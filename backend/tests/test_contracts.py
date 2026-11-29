from app.services.contracts import compare_contracts, fingerprint

def test_fingerprint_is_stable():
    assert fingerprint({"b": 2, "a": 1}) == fingerprint({"a": 1, "b": 2})

def test_removed_property_is_breaking():
    changes = compare_contracts({"properties": {"id": {"type": "integer"}, "name": {"type": "string"}}}, {"properties": {"id": {"type": "integer"}}})
    assert any(c["type"] == "breaking" and "name" in c["path"] for c in changes)

def test_type_change_is_breaking():
    changes = compare_contracts({"properties": {"id": {"type": "integer"}}}, {"properties": {"id": {"type": "string"}}})
    assert changes[0]["type"] == "breaking"

def test_addition_is_additive():
    changes = compare_contracts({"properties": {"id": {"type": "integer"}}}, {"properties": {"id": {"type": "integer"}, "name": {"type": "string"}}})
    assert changes[0]["type"] == "additive"

def test_new_required_property_is_flagged():
    changes = compare_contracts({"properties": {"id": {"type": "integer"}}, "required": ["id"]}, {"properties": {"id": {"type": "integer"}, "email": {"type": "string"}}, "required": ["id", "email"]})
    assert any(c["type"] == "potentially_breaking" for c in changes)
