import pytest
from app.engine.safety import validate_target, UnsafeTarget

def test_rejects_file_scheme():
    with pytest.raises(UnsafeTarget): validate_target("file:///etc/passwd")

def test_rejects_url_credentials():
    with pytest.raises(UnsafeTarget): validate_target("https://user:pass@example.com")
