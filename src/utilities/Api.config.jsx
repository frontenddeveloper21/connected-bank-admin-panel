import axios from "axios";
import { AppKeys } from "./AppKeys";

// const axiosInstance = axios.create({
//   baseURL: AppKeys.APIURL,
//   headers: { "Content-Type": "application/json" },
// });

// export default axiosInstance;

const axiosInstance = axios.create({
  baseURL: AppKeys.APIURL,
  headers: { "Content-Type": "application/json" },
});

const axiosInstanceSelect = axios.create({
  baseURL: AppKeys.APISELECT,
  headers: { "Content-Type": "application/json" },
});

const axiosInstanceConfig = axios.create({
  baseURL: AppKeys.APIIPURL,
  headers: { "Content-Type": "application/json" },
});

const axiosFile = axios.create({
  baseURL: AppKeys.APIIPURL,
  headers: { "Content-Type": "multipart/form-data" },
});

export { axiosInstance, axiosInstanceConfig, axiosFile, axiosInstanceSelect };
export default axiosInstance;

export const gettelemetry = async () => {

  const ipRes = await fetch("https://api.ipify.org?format=json");
  const ipData = await ipRes.json();
  const ip = ipData.ip;

  const userAgent = navigator.userAgent;
  const platform = navigator.platform;

  const browser = (() => {
    if (userAgent.includes("Chrome")) return "Chrome";
    if (userAgent.includes("Firefox")) return "Firefox";
    if (userAgent.includes("Safari")) return "Safari";
    return "Unknown";
  })();

  const os = (() => {
    if (platform.includes("Win")) return "Windows";
    if (platform.includes("Mac")) return "MacOS";
    if (platform.includes("Linux")) return "Linux";
    return "Unknown";
  })();

  let geo_location = {};
  let extended_info = {};
  try {
    const geoRes = await fetch(`https://ipapi.co/${ip}/json/`);
    const geoData = await geoRes.json();

    geo_location = {
      as: geoData.asn,
      isp: geoData.org,
      lat: geoData.latitude,
      lon: geoData.longitude,
      org: geoData.org,
      zip: geoData.postal,
      city: geoData.city,
      query: ip,
      region: geoData.region,
      country: geoData.country_name,
      timezone: geoData.timezone,
      regionName: geoData.region,
      countryCode: geoData.country_code
    };

    extended_info = {
      country_name: geoData.country_name,
      region_name: geoData.region,
      city_name: geoData.city,
      is_proxy: geoData.proxy || false,
      is_vpn: geoData.vpn || false
    };

  } catch (e) {
    console.warn("Geo info fetch failed", e);
  }

  const systemInfo = {
    ip,
    os,
    browser,
    geo_location,
    ...extended_info 
  };

  return {
      ip: ip,
      system: JSON.stringify(systemInfo)
  };
};