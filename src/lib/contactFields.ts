export const contactLimits = { name: 120, email: 254, message: 5000 };

export const contactEmailPattern =
  /^(?!\.)(?![^@]*\.\.)(?![^@]*\.@)[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
