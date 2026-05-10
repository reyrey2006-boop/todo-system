const axios = require("axios");

const BASE_URL = "http://localhost:3001/users";

exports.getUserByEmail = async (email) => {
  const res = await axios.get(`${BASE_URL}?email=${email}`);
  return res.data[0];
};

exports.createUser = async (user) => {
  const res = await axios.post(BASE_URL, user);
  return res.data;
};