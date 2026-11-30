
from urllib.parse import urlparse
import ipaddress
import socket


class UnsafeTarget(ValueError):
    pass


def validate_target(
    url: str,
    allow_private: bool = True,
    allowed_hosts: list[str] | None = None,
) -> str:
    parsed = urlparse(url)

    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise UnsafeTarget("Only valid http:// or https:// URLs are allowed")

    if parsed.username or parsed.password:
        raise UnsafeTarget(
            "Credentials in URLs are not allowed; use the authentication/header fields"
        )

    host = parsed.hostname.lower().rstrip(".")

    # Production allowlist: exact hostname matching only.
    if allowed_hosts is not None:
        approved = {
            item.strip().lower().rstrip(".")
            for item in allowed_hosts
            if item.strip()
        }

        if host not in approved:
            raise UnsafeTarget("This target host is not on the approved allowlist")

    if host in {"localhost", "localhost.localdomain"}:
        if allow_private:
            return url
        raise UnsafeTarget("Local targets are disabled in this deployment")

    try:
        addresses = {ipaddress.ip_address(host)}
    except ValueError:
        try:
            resolved = socket.getaddrinfo(
                host,
                parsed.port or (443 if parsed.scheme == "https" else 80),
                type=socket.SOCK_STREAM,
            )
            addresses = {
                ipaddress.ip_address(item[4][0])
                for item in resolved
            }
        except (socket.gaierror, ValueError) as exc:
            raise UnsafeTarget("Target hostname could not be resolved") from exc

    if not addresses:
        raise UnsafeTarget("Target hostname could not be resolved")

    for address in addresses:
        if (
            address.is_loopback
            or address.is_private
            or address.is_link_local
            or address.is_multicast
            or address.is_reserved
            or address.is_unspecified
        ):
            if allow_private:
                continue

            raise UnsafeTarget(
                "Private, loopback, link-local and reserved targets are blocked"
            )

    return url
