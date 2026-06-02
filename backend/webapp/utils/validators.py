"""
Shared validation helpers for backend views.
Centralises password rules so register and reset stay in sync.
"""

from datetime import date

from webapp.limits import PASSWORD_MIN

SPECIAL_CHARS = "!@#$%^&*()-_+=<>?/.,;:'\"[]{}|\\`~"


def validate_due_date(due_date, current=None):
    """
    Returns an error string if due_date is missing/malformed or in the past,
    otherwise None. Earliest allowed date is today. When `current` (the
    already-stored date) is passed and the value is unchanged, an existing
    past date is allowed so edits to other fields aren't blocked.
    """
    try:
        parsed = date.fromisoformat(due_date)
    except (ValueError, TypeError):
        return "Invalid due date."
    if parsed < date.today() and parsed != current:
        return "Due date cannot be in the past."
    return None


def validate_password_complexity(password):
    """
    Returns a list of error strings, or empty list if password is valid.
    Rules: min 8 chars, 1 upper, 1 lower, 1 digit, 1 special character.
    """
    errors = []

    if not password:
        return ["Password is required"]

    if len(password) < PASSWORD_MIN:
        errors.append(f"Password must be at least {PASSWORD_MIN} characters")
    if not any(c.isupper() for c in password):
        errors.append("Must include uppercase letter")
    if not any(c.islower() for c in password):
        errors.append("Must include lowercase letter")
    if not any(c.isdigit() for c in password):
        errors.append("Must include number")
    if not any(c in SPECIAL_CHARS for c in password):
        errors.append("Must include special character")

    return errors


def validate_required_fields(data, fields):
    """
    Check that all named fields exist and are non-empty in request data.
    Returns dict of field -> error list, or empty dict if all present.
    """
    errors = {}
    for field in fields:
        val = data.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            errors[field] = [f"{field.replace('_', ' ').title()} is required"]
    return errors
