const onvif = require("node-onvif");
// const onvif = require("onvif");
let discovered = [];

const startDiscovery = async () => {
  console.log("Start the discovery process.");

  await onvif
    .startProbe()
    .then((device_info_list) => {
      console.log(device_info_list.length + " devices were found.");

      // Show the device name and the URL of the end point.
      device_info_list.forEach((info) => {
        console.log("- " + info.urn);
        console.log("  - " + info.name);
        console.log("  - " + info.xaddrs[0]);
      });

      return device_info_list;
    })
    .catch((error) => {
      console.error(error);
    });
};

const getCameraByIP = async (ip) => {
  // Create an OnvifDevice object
  console.log("ip", ip);
  let device = new onvif.OnvifDevice({
    xaddr: `http://${ip}/onvif/device_service`,
    user: "admin",
    pass: "Asdf2025.",
  });

  // Initialize the OnvifDevice object
  const info = await device.init();
  // Show the detailed information of the device.
  device.getUdpStreamUrl();
  console.log(JSON.stringify(info, null, "  "));

  return {
    rtspURL: device.getUdpStreamUrl(),
    id: 1,
    hostname: '192.168.1.64',
    ...info,
  };
};

function getCameras() {
  return discovered;
}

module.exports = { startDiscovery, getCameras, getCameraByIP };
