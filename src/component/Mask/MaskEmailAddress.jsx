const MaskEmailAdress = (email) => {
  if (!email || !email.includes("@")) return "";
  const [username, domain] = email.split("@");

  if (username.length <= 4) {
    return `${username.charAt(0)}${"*".repeat(username.length - 1)}@${domain}`;
  }

  const visibleStart = username.slice(0, 2);
  const visibleEnd = username.slice(-2);
  const maskedUsername =
    visibleStart + "*".repeat(username.length - 4) + visibleEnd;
  return `${maskedUsername}@${domain}`;
};

export default MaskEmailAdress;