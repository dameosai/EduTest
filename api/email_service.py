import os
import smtplib
import datetime
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Dict, Any, List
import httpx
from dotenv import load_dotenv

load_dotenv()

APP_NAME: str = os.getenv("APP_NAME", "EDUTEST")
APP_URL: str = os.getenv("APP_URL", "http://localhost:3000").rstrip("/")
EMAIL_PROVIDER: str = os.getenv("EMAIL_PROVIDER", "auto").lower().strip()

# -------------------------------------------------------------
# 1. Gmail SMTP Configuration
# -------------------------------------------------------------
GMAIL_USER: str = os.getenv("GMAIL_USER", "").strip()
GMAIL_APP_PASSWORD: str = os.getenv("GMAIL_APP_PASSWORD", "").strip()
GMAIL_FROM_EMAIL: str = os.getenv("GMAIL_FROM_EMAIL", "").strip()
GMAIL_FROM_NAME: str = os.getenv("GMAIL_FROM_NAME", "").strip()

# -------------------------------------------------------------
# 2. Brevo (Sendinblue) Configuration
# -------------------------------------------------------------
BREVO_API_KEY: str = os.getenv("BREVO_API_KEY", "").strip()
BREVO_SMTP_LOGIN: str = os.getenv("BREVO_SMTP_LOGIN", "").strip()
BREVO_SMTP_PASSWORD: str = os.getenv("BREVO_SMTP_PASSWORD", "").strip()
BREVO_FROM_EMAIL: str = os.getenv("BREVO_FROM_EMAIL", "").strip()
BREVO_FROM_NAME: str = os.getenv("BREVO_FROM_NAME", APP_NAME).strip()

# -------------------------------------------------------------
# 3. Generic SMTP Configuration
# -------------------------------------------------------------
SMTP_SERVER: str = os.getenv("SMTP_SERVER", "").strip()
SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
SMTP_LOGIN: str = os.getenv("SMTP_LOGIN", "").strip()
SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "").strip()
SMTP_FROM_EMAIL: str = os.getenv("SMTP_FROM_EMAIL", "no-reply@edutest.com").strip()
SMTP_FROM_NAME: str = os.getenv("SMTP_FROM_NAME", APP_NAME).strip()


# =============================================================
# HTML Email Templates
# =============================================================
def _render_reset_email_html(code: str, recipient_email: str) -> str:
    current_year = datetime.datetime.now(datetime.timezone.utc).year
    formatted_code = " ".join(list(code.upper().strip()))

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verification Code - {APP_NAME}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #ffffff; border-radius: 28px; box-shadow: 0 16px 40px rgba(15, 23, 42, 0.08); border: 1px solid #e2e8f0; overflow: hidden;">
          <tr>
            <td style="background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 50%, #1e1b4b 100%); padding: 36px 32px 30px; text-align: center;">
              <div style="display: inline-block; background: rgba(255, 255, 255, 0.16); backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 16px; padding: 8px 20px; margin-bottom: 12px;">
                <span style="font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: 2.5px;">{APP_NAME}</span>
              </div>
              <h1 style="margin: 8px 0 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: -0.5px;">Password Reset Verification</h1>
            </td>
          </tr>
          <tr>
            <td style="padding: 36px 32px 28px;">
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #334155;">Hello,</p>
              <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #475569;">
                We received a request to reset the password for your <strong style="color: #0f172a;">{APP_NAME}</strong> account (<span style="color: #2563eb;">{recipient_email}</span>).
              </p>
              <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #475569;">
                Enter the following 6-digit verification code in the application to proceed:
              </p>
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 28px 0;">
                <tr>
                  <td align="center">
                    <div style="background-color: #f8fafc; border: 2px dashed #94a3b8; border-radius: 20px; padding: 22px 32px; display: inline-block; text-align: center;">
                      <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #64748b; font-weight: 700; margin-bottom: 8px;">Reset Verification Code</div>
                      <div style="font-family: 'Courier New', Courier, monospace, sans-serif; font-size: 32px; font-weight: 800; color: #0f172a; letter-spacing: 6px;">
                        {formatted_code}
                      </div>
                    </div>
                  </td>
                </tr>
              </table>
              <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 14px; padding: 14px 18px; margin: 24px 0 20px;">
                <p style="margin: 0; font-size: 13.5px; line-height: 1.5; color: #1e40af;">
                  ⏱️ <strong>Code expires in 15 minutes.</strong> Please do not share this code with anyone.
                </p>
              </div>
              <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #94a3b8;">
                If you did not request this password reset, no action is needed — your account remains completely secure.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f8fafc; padding: 22px 32px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0 0 6px; font-size: 12px; color: #64748b; font-weight: 600;">
                {APP_NAME} Authentication System
              </p>
              <p style="margin: 0; font-size: 11.5px; color: #94a3b8;">
                &copy; {current_year} {APP_NAME}. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def _render_activation_email_html(name: str, activation_url: str) -> str:
    current_year = datetime.datetime.now(datetime.timezone.utc).year

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Activate Your Teacher Account - {APP_NAME}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #ffffff; border-radius: 28px; box-shadow: 0 16px 40px rgba(15, 23, 42, 0.08); border: 1px solid #e2e8f0; overflow: hidden;">
          <tr>
            <td style="background: linear-gradient(135deg, #059669 0%, #0284c7 60%, #1e1b4b 100%); padding: 36px 32px 30px; text-align: center;">
              <div style="display: inline-block; background: rgba(255, 255, 255, 0.16); backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 16px; padding: 8px 20px; margin-bottom: 12px;">
                <span style="font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: 2.5px;">{APP_NAME}</span>
              </div>
              <h1 style="margin: 8px 0 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: -0.5px;">Teacher Account Activation</h1>
            </td>
          </tr>
          <tr>
            <td style="padding: 36px 32px 28px;">
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #334155;">Hello <strong>{name}</strong>,</p>
              <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #475569;">
                Welcome to <strong style="color: #0f172a;">{APP_NAME}</strong>! Your account has been registered with the role of <strong style="color: #059669;">Teacher</strong>.
              </p>
              <p style="margin: 0 0 28px; font-size: 15px; line-height: 1.6; color: #475569;">
                Please click the button below to activate your account and access your teaching dashboard:
              </p>

              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 28px 0;">
                <tr>
                  <td align="center">
                    <a href="{activation_url}" target="_blank" style="display: inline-block; background-color: #0f172a; color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; padding: 16px 36px; border-radius: 16px; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.25);">
                      Activate Teacher Account &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <div style="background-color: #fef3c7; border: 1px solid #fde68a; border-radius: 14px; padding: 14px 18px; margin: 24px 0 20px;">
                <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #92400e;">
                  ⏳ <strong>Valid for 24 hours only.</strong> This link can only be used once. After activation, this link will permanently expire.
                </p>
              </div>

              <p style="margin: 0 0 8px; font-size: 12.5px; line-height: 1.6; color: #64748b;">
                If the button above does not work, copy and paste this link into your browser:
              </p>
              <p style="margin: 0 0 24px; font-size: 12px; word-break: break-all; color: #2563eb;">
                <a href="{activation_url}" style="color: #2563eb; text-decoration: underline;">{activation_url}</a>
              </p>

              <p style="margin: 0; font-size: 12.5px; line-height: 1.6; color: #94a3b8;">
                If you did not register for an account on {APP_NAME}, you can safely disregard this message.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f8fafc; padding: 22px 32px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0 0 6px; font-size: 12px; color: #64748b; font-weight: 600;">
                {APP_NAME} Education Platform
              </p>
              <p style="margin: 0; font-size: 11.5px; color: #94a3b8;">
                &copy; {current_year} {APP_NAME}. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


# =============================================================
# Provider Hierarchy (Base, Gmail, Brevo, Generic SMTP, Simulated)
# =============================================================
class BaseEmailProvider:
    name: str = "base"

    def is_configured(self) -> bool:
        return False

    def send(
        self,
        subject: str,
        recipient_email: str,
        html_content: str,
        text_content: str,
    ) -> Dict[str, Any]:
        raise NotImplementedError


# -------------------------------------------------------------
# 1. Gmail SMTP Provider
# -------------------------------------------------------------
class GmailEmailProvider(BaseEmailProvider):
    name = "gmail"

    def __init__(self):
        self.username = GMAIL_USER or (SMTP_LOGIN if "gmail" in SMTP_SERVER.lower() else "")
        self.password = GMAIL_APP_PASSWORD or (SMTP_PASSWORD if "gmail" in SMTP_SERVER.lower() else "")
        self.from_email = GMAIL_FROM_EMAIL or SMTP_FROM_EMAIL or self.username
        self.from_name = GMAIL_FROM_NAME or SMTP_FROM_NAME or "no reply"
        self.port = 587
        self.server = "smtp.gmail.com"

    def is_configured(self) -> bool:
        return bool(self.username and self.password)

    def send(
        self,
        subject: str,
        recipient_email: str,
        html_content: str,
        text_content: str,
    ) -> Dict[str, Any]:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{self.from_name} <{self.from_email}>"
        msg["To"] = recipient_email

        msg.attach(MIMEText(text_content, "plain", "utf-8"))
        msg.attach(MIMEText(html_content, "html", "utf-8"))

        with smtplib.SMTP(self.server, self.port, timeout=12.0) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(self.username, self.password)
            # Use authenticated username as envelope sender for Gmail
            server.sendmail(self.username, [recipient_email], msg.as_string())

        print(f"[{APP_NAME} Email] Dispatched via Gmail SMTP to {recipient_email}")
        return {"success": True, "provider": "gmail", "recipient": recipient_email}


# -------------------------------------------------------------
# 2. Brevo (Sendinblue) Provider (REST API + SMTP Relay)
# -------------------------------------------------------------
class BrevoEmailProvider(BaseEmailProvider):
    name = "brevo"

    def __init__(self):
        self.api_key = BREVO_API_KEY
        self.smtp_login = BREVO_SMTP_LOGIN or (SMTP_LOGIN if "brevo" in SMTP_SERVER.lower() else "")
        self.smtp_password = BREVO_SMTP_PASSWORD or (SMTP_PASSWORD if "brevo" in SMTP_SERVER.lower() else "") or self.api_key
        self.from_email = BREVO_FROM_EMAIL or (SMTP_FROM_EMAIL if "brevo" in SMTP_SERVER.lower() else "") or "no-reply@edutest.com"
        self.from_name = BREVO_FROM_NAME or SMTP_FROM_NAME or APP_NAME
        self.server = "smtp-relay.brevo.com"
        self.port = 587

    def is_configured(self) -> bool:
        return bool(self.api_key or (self.smtp_login and self.smtp_password))

    def send(
        self,
        subject: str,
        recipient_email: str,
        html_content: str,
        text_content: str,
    ) -> Dict[str, Any]:
        # A. Brevo REST API v3 (if key starts with xkeysib-)
        if self.api_key and self.api_key.startswith("xkeysib-"):
            try:
                url = "https://api.brevo.com/v3/smtp/email"
                headers = {
                    "accept": "application/json",
                    "api-key": self.api_key,
                    "content-type": "application/json",
                }
                payload: Dict[str, Any] = {
                    "sender": {"name": str(self.from_name), "email": str(self.from_email)},
                    "to": [{"email": str(recipient_email)}],
                    "subject": str(subject),
                    "htmlContent": str(html_content),
                    "textContent": str(text_content),
                }
                with httpx.Client(timeout=10.0) as client:
                    res = client.post(url, headers=headers, json=payload)
                    if res.status_code in (200, 201, 202):
                        print(f"[{APP_NAME} Email] Dispatched via Brevo REST API to {recipient_email}")
                        return {"success": True, "provider": "brevo_rest", "recipient": recipient_email}
                    else:
                        print(f"[{APP_NAME} Email Warning] Brevo REST API returned {res.status_code}: {res.text}")
            except Exception as e:
                print(f"[{APP_NAME} Email Error] Brevo REST API failed: {e}")

        # B. Brevo SMTP Relay (smtp-relay.brevo.com:587)
        if self.smtp_login and self.smtp_password:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"{self.from_name} <{self.from_email}>"
            msg["To"] = recipient_email

            msg.attach(MIMEText(text_content, "plain", "utf-8"))
            msg.attach(MIMEText(html_content, "html", "utf-8"))

            with smtplib.SMTP(self.server, self.port, timeout=12.0) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                server.login(self.smtp_login, self.smtp_password)
                server.sendmail(self.from_email, [recipient_email], msg.as_string())

            print(f"[{APP_NAME} Email] Dispatched via Brevo SMTP to {recipient_email}")
            return {"success": True, "provider": "brevo_smtp", "recipient": recipient_email}

        raise RuntimeError("Brevo is not properly configured with an API key or SMTP login.")


# -------------------------------------------------------------
# 3. Generic Custom SMTP Provider
# -------------------------------------------------------------
class GenericSMTPProvider(BaseEmailProvider):
    name = "smtp"

    def __init__(self):
        self.server = SMTP_SERVER
        self.port = SMTP_PORT
        self.login = SMTP_LOGIN
        self.password = SMTP_PASSWORD
        self.from_email = SMTP_FROM_EMAIL
        self.from_name = SMTP_FROM_NAME

    def is_configured(self) -> bool:
        return bool(self.server and self.password)

    def send(
        self,
        subject: str,
        recipient_email: str,
        html_content: str,
        text_content: str,
    ) -> Dict[str, Any]:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{self.from_name} <{self.from_email}>"
        msg["To"] = recipient_email

        msg.attach(MIMEText(text_content, "plain", "utf-8"))
        msg.attach(MIMEText(html_content, "html", "utf-8"))

        sender_envelope = self.login if "gmail" in self.server.lower() else self.from_email

        if self.port == 465:
            with smtplib.SMTP_SSL(self.server, self.port, timeout=12.0) as server:
                if self.login and self.password:
                    server.login(self.login, self.password)
                server.sendmail(sender_envelope, [recipient_email], msg.as_string())
        else:
            with smtplib.SMTP(self.server, self.port, timeout=12.0) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                if self.login and self.password:
                    server.login(self.login, self.password)
                server.sendmail(sender_envelope, [recipient_email], msg.as_string())

        print(f"[{APP_NAME} Email] Dispatched via Generic SMTP ({self.server}) to {recipient_email}")
        return {"success": True, "provider": "smtp", "recipient": recipient_email}


# -------------------------------------------------------------
# 4. Simulation Provider (Local Dev / Offline fallback)
# -------------------------------------------------------------
class SimulatedEmailProvider(BaseEmailProvider):
    name = "simulated"

    def is_configured(self) -> bool:
        return True

    def send(
        self,
        subject: str,
        recipient_email: str,
        html_content: str,
        text_content: str,
    ) -> Dict[str, Any]:
        print(f"\n==========================================")
        print(f"  [{APP_NAME} EMAIL SIMULATION]")
        print(f"  To: {recipient_email}")
        print(f"  Subject: {subject}")
        print(f"  Content:\n{text_content}")
        print(f"==========================================\n")
        return {"success": True, "provider": "simulated", "recipient": recipient_email}


# =============================================================
# Dynamic Provider Selector / Factory (like get_database())
# =============================================================
def get_email_provider() -> BaseEmailProvider:
    """
    Dynamically selects the email provider based on configuration:
    1. If EMAIL_PROVIDER is explicitly set ('gmail', 'brevo', 'smtp'), use that.
    2. If EMAIL_PROVIDER is 'auto', detect which service has active credentials.
    """
    mode = EMAIL_PROVIDER

    # Explicit override: Brevo
    if mode == "brevo":
        brevo = BrevoEmailProvider()
        if brevo.is_configured():
            return brevo

    # Explicit override: Gmail
    if mode == "gmail":
        gmail = GmailEmailProvider()
        if gmail.is_configured():
            return gmail

    # Explicit override: Generic SMTP
    if mode == "smtp":
        smtp = GenericSMTPProvider()
        if smtp.is_configured():
            return smtp

    # Automatic Dynamic Detection
    # 1. Check Gmail
    gmail = GmailEmailProvider()
    if gmail.is_configured():
        return gmail

    # 2. Check Brevo
    brevo = BrevoEmailProvider()
    if brevo.is_configured():
        return brevo

    # 3. Check Generic SMTP
    custom_smtp = GenericSMTPProvider()
    if custom_smtp.is_configured():
        return custom_smtp

    # 4. Simulated fallback
    return SimulatedEmailProvider()


def _dispatch_email(subject: str, recipient_email: str, html_content: str, text_content: str) -> Dict[str, Any]:
    recipient_email = recipient_email.lower().strip()
    provider = get_email_provider()

    try:
        return provider.send(subject, recipient_email, html_content, text_content)
    except Exception as e:
        print(f"[{APP_NAME} Email Error] Primary provider ({provider.name}) failed: {e}")

        # Intelligent Fallback: if Brevo failed, try Gmail if configured, or vice-versa
        fallback_providers: List[BaseEmailProvider] = [
            GmailEmailProvider(),
            BrevoEmailProvider(),
            GenericSMTPProvider(),
        ]
        for fallback in fallback_providers:
            if fallback.name != provider.name and fallback.is_configured():
                try:
                    print(f"[{APP_NAME} Email] Attempting fallback to {fallback.name}...")
                    return fallback.send(subject, recipient_email, html_content, text_content)
                except Exception as fb_err:
                    print(f"[{APP_NAME} Email Error] Fallback provider ({fallback.name}) failed: {fb_err}")

        # Final local fallback simulation so workflow never crashes
        sim = SimulatedEmailProvider()
        return sim.send(subject, recipient_email, html_content, text_content)


def send_password_reset_email(recipient_email: str, code: str) -> Dict[str, Any]:
    subject = f"Your {APP_NAME} Verification Code: {code.upper()}"
    html_content = _render_reset_email_html(code, recipient_email)
    text_content = f"Your {APP_NAME} verification code is: {code.upper()}. Valid for 15 minutes."
    return _dispatch_email(subject, recipient_email, html_content, text_content)

def send_account_activation_email(recipient_email: str, name: str, activation_url: str) -> Dict[str, Any]:
    subject = f"Activate Your {APP_NAME} Teacher Account"
    html_content = _render_activation_email_html(name, activation_url)
    text_content = f"Hello {name},\n\nPlease activate your {APP_NAME} Teacher account using this link:\n{activation_url}\n\nThis link is valid for 24 hours and can only be used once."
    return _dispatch_email(subject, recipient_email, html_content, text_content)


def send_email_change_code(recipient_email: str, code: str, is_new: bool = False) -> Dict[str, Any]:
    label = "New Email Confirmation" if is_new else "Current Account Verification"
    subject = f"{APP_NAME} Email Change Code: {code.upper()} ({label})"
    html_content = _render_reset_email_html(code, recipient_email)
    text_content = f"Your {APP_NAME} email change verification code ({label}) is: {code.upper()}. Valid for 15 minutes."
    return _dispatch_email(subject, recipient_email, html_content, text_content)
