from pydantic import BaseModel, EmailStr


class GoogleLoginRequest(BaseModel):
  id_token: str
  email: EmailStr
  first_name: str
  last_name: str

