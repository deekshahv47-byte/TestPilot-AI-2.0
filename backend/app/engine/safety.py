from urllib.parse import urlparse
import ipaddress, socket

class UnsafeTarget(ValueError):
    pass

def validate_target(url: str, allow_private: bool = True) -> str:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise UnsafeTarget("Only valid http:// or https:// URLs are allowed")
    if parsed.username or parsed.password:
        raise UnsafeTarget("Credentials in URLs are not allowed; use the authentication/header fields")
    host = parsed.hostname.lower()
    if host in {"localhost", "localhost.localdomain"}:
        if allow_private: return url
        raise UnsafeTarget("Local targets are disabled in this deployment")
    try:
        addresses = {ipaddress.ip_address(host)}
    except ValueError:
        try:
            addresses = {ipaddress.ip_address(item[4][0]) for item in socket.getaddrinfo(host, parsed.port or (443 if parsed.scheme == 'https' else 80))}
        except socket.gaierror as exc:
            raise UnsafeTarget("Target hostname could not be resolved") from exc
    for address in addresses:
        if address.is_loopback or address.is_private or address.is_link_local or address.is_multicast or address.is_reserved:
            if allow_private: continue
            raise UnsafeTarget("Private, loopback, link-local and reserved targets are blocked")
    return url
