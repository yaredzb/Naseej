from typing import Literal

from pydantic import BaseModel, Field


class Login(BaseModel):
    email: str = Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=8, max_length=256)


class Registration(Login):
    account_type: Literal["student", "business"]
