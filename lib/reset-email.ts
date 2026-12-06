export interface ResetEmail {
  subject: string;
  text: string;
  html: string;
}

const SITE = "https://myweightlossjournal.com";

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

function layout(paragraphs: string[], button: { label: string; href: string }, footer: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1f2a37;max-width:520px">
${paragraphs.map((p) => `<p>${escape(p)}</p>`).join("\n")}
<p><a href="${escape(button.href)}" style="display:inline-block;background:#1d4f91;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px">${escape(button.label)}</a></p>
<p style="font-size:13px;color:#667085">If the button doesn't work, copy this link into your browser:<br><a href="${escape(button.href)}" style="color:#667085;word-break:break-all">${escape(button.href)}</a></p>
<p style="font-size:13px;color:#667085;margin-top:28px">${escape(footer)}</p>
</div>`;
}

const FOOTER = "My Weight Loss Journal. If you didn't ask for this, you can ignore this email and nothing will change.";

/**
 * The email someone gets after choosing Reset password.
 * - link: the reset link, when an account exists for the address.
 * - google: the account was made with Google and has no password yet.
 * With no link there is no account, and the email says how to make one,
 * so the screen never has to reveal whether an address is registered.
 */
export function resetEmail(input: { name: string; link: string | null; google: boolean }): ResetEmail {
  const hello = input.name.trim() ? `Hello ${input.name.trim().split(/\s+/)[0]},` : "Hello,";

  if (!input.link) {
    const signup = `${SITE}/login?new=1`;
    const lines = [
      hello,
      "Someone asked to reset the password for this email address at My Weight Loss Journal, but there is no account with this address yet.",
      "To start, create an account on the website with this email address and a password. You can then sign in to the phone app with the same email and password.",
    ];
    return {
      subject: "There is no My Weight Loss Journal account for this email",
      text: [...lines, `Create an account: ${signup}`, FOOTER].join("\n\n"),
      html: layout(lines, { label: "Create an account", href: signup }, FOOTER),
    };
  }

  const lines = [
    hello,
    input.google
      ? "You signed up with Google, so your account has no password yet. Use the button below to choose one. You can then sign in to the phone app with this email and that password, and Google sign-in on the website keeps working."
      : "Use the button below to choose a new password for My Weight Loss Journal.",
    "The link works once and runs out after an hour. If it has run out, choose Reset password again.",
  ];
  return {
    subject: input.google ? "Choose a password for My Weight Loss Journal" : "Reset your My Weight Loss Journal password",
    text: [...lines, `Choose a password: ${input.link}`, FOOTER].join("\n\n"),
    html: layout(lines, { label: "Choose a password", href: input.link }, FOOTER),
  };
}
