export const formatINR = (num) => {
  return "₹" + Number(num).toLocaleString("en-IN");
};

export const getWAUrl = (text) => {
  return `https://wa.me/918891529943?text=${encodeURIComponent(text)}`;
};
