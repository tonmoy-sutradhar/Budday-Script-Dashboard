// src/redux/api/baseUrl.js
const url = "http://192.168.0.102:3000/api";
console.log(new URL("http://192.168.0.102:3000/api").origin);
// -> "http://192.168.0.102:3000"

export default url;
