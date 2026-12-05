// Small helper functions used by the forms

export function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email);
}

export function isValidPhone(phone) {
  return /^\d{10}$/.test(phone.replace(/\s/g, ""));
}
