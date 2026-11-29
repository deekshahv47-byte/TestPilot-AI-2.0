import hashlib, json

def fingerprint(schema: dict) -> str:
    canonical = json.dumps(schema, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    return hashlib.sha256(canonical.encode()).hexdigest()

def compare_contracts(old: dict, new: dict) -> list[dict]:
    """Conservative JSON-schema structural diff; flags removed/changed properties."""
    changes = []
    old_props = old.get("properties", {})
    new_props = new.get("properties", {})
    for key in sorted(old_props.keys() - new_props.keys()):
        changes.append({"type": "breaking", "path": f"$.properties.{key}", "message": f"Property '{key}' was removed"})
    for key in sorted(new_props.keys() - old_props.keys()):
        changes.append({"type": "additive", "path": f"$.properties.{key}", "message": f"Property '{key}' was added"})
    for key in sorted(old_props.keys() & new_props.keys()):
        before, after = old_props[key], new_props[key]
        if before.get("type") != after.get("type"):
            changes.append({"type": "breaking", "path": f"$.properties.{key}.type", "message": f"Type changed from {before.get('type')} to {after.get('type')}"})
    old_required, new_required = set(old.get("required", [])), set(new.get("required", []))
    for key in sorted(new_required - old_required):
        changes.append({"type": "potentially_breaking", "path": "$.required", "message": f"'{key}' became required"})
    return changes
