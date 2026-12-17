"""Request bodies for the public forms. Field names are camelCase to match the frontend.

Choice fields (service, budget, timeline, topic) are checked for presence and length only,
not against a fixed list: if the options on the site change, inquiries keep arriving instead
of being rejected.
"""

from __future__ import annotations

from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, StringConstraints
from pydantic.alias_generators import to_camel

# Keep these in step with the frontend (MIN_DESCRIPTION, MIN_SUPPORT_MESSAGE).
MIN_DESCRIPTION = 20
MIN_SUPPORT_MESSAGE = 20

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)]
Choice = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
OptionalChoice = Annotated[str, StringConstraints(strip_whitespace=True, max_length=80)]
Honeypot = Annotated[str, StringConstraints(max_length=500)]


class _Form(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel, populate_by_name=True, extra="ignore", str_strip_whitespace=True
    )

    #: Hidden "website" field. People never see it; bots that fill every field do.
    website: Honeypot = ""


class ProjectInquiry(_Form):
    full_name: Name
    email: EmailStr  # email-validator enforces the 254-character limit
    company: ShortText
    country: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
    service: Choice
    budget: OptionalChoice = ""
    timeline: OptionalChoice = ""
    description: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=MIN_DESCRIPTION, max_length=5000)
    ]


class SupportMessage(_Form):
    name: Name
    email: EmailStr  # email-validator enforces the 254-character limit
    topic: Choice
    message: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=MIN_SUPPORT_MESSAGE, max_length=5000)
    ]


#: Friendly messages per field, shown under the field on the site. Same wording as the frontend.
FIELD_MESSAGES: dict[str, dict[str, str]] = {
    "fullName": {"missing": "Please enter your name.", "too_long": "That name is too long."},
    "name": {"missing": "Please enter your name.", "too_long": "That name is too long."},
    "email": {"missing": "Please enter your email.", "invalid": "Please enter a valid email."},
    "company": {"missing": "Please enter your organization.", "too_long": "That name is too long."},
    "country": {"missing": "Please enter your country.", "too_long": "That is too long."},
    "service": {"missing": "Please select a service."},
    "topic": {"missing": "Please choose a topic."},
    "description": {
        "missing": "Please tell us a little about the project.",
        "too_short": "A few more details would help.",
        "too_long": "Please keep it under 5,000 characters.",
    },
    "message": {
        "missing": "Please describe your question.",
        "too_short": "A few more details would help us answer.",
        "too_long": "Please keep it under 5,000 characters.",
    },
}
