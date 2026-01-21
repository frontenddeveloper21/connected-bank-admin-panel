const MaskMobileNumber = (mobile) => {
  if (!mobile) return "";
  return mobile.slice(0, -4).replace(/\d/g, "*") + mobile.slice(-4);
};

export default MaskMobileNumber;