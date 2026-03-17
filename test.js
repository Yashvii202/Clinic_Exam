const axios = require('axios');
const fs = require('fs');

async function getSwagger() {
  try {
    const res = await axios.get('https://cmsback.sampaarsh.cloud/api-docs/swagger-ui-init.js');
    fs.writeFileSync('swagger.js', res.data);
    console.log("Saved to swagger.js");
  } catch (err) {
    console.error(err.message);
  }
}

getSwagger();
