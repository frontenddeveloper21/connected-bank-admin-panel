
// import axios from 'axios';


// // Masterpanel

// const aesCrypt = async (data, operation) => {
//   const hexStringToByteArray = (hex) => {
//     const bytes = [];
//     for (let i = 0; i < hex.length; i += 2) {
//       bytes.push(parseInt(hex.substring(i, i + 2), 16));
//     }
//     return new Uint8Array(bytes);
//   };

//   const ivBytes = hexStringToByteArray("000102030405060708090a0b0c0d0e0f");
//   const saltBytes = hexStringToByteArray("000102030405060708090a0b0c0d0e0f");

//   const encoder = new TextEncoder();
//   const decoder = new TextDecoder();
//   const passphraseBytes = encoder.encode(
//     "A1K56H7FLOH648HJK096KGS64GHFH975LOIUYUR42D5G"
//   );
//   const keyMaterial = await crypto.subtle.importKey(
//     "raw",
//     passphraseBytes,
//     "PBKDF2",
//     false,
//     ["deriveKey"]
//   );

//   const key = await crypto.subtle.deriveKey(
//     {
//       name: "PBKDF2",
//       salt: saltBytes,
//       iterations: 1000,
//       hash: "SHA-1",
//     },
//     keyMaterial,
//     { name: "AES-CBC", length: 256 },
//     false,
//     ["encrypt", "decrypt"]
//   );

//   if (operation === "encrypt") {
//     const dataBytes = encoder.encode(data);
//     const encryptedBytes = await crypto.subtle.encrypt(
//       { name: "AES-CBC", iv: ivBytes },
//       key,
//       dataBytes
//     );
//     return btoa(String.fromCharCode(...new Uint8Array(encryptedBytes)));
//   } else if (operation === "decrypt") {
//     const encryptedBytes = Uint8Array.from(atob(data), (char) =>
//       char.charCodeAt(0)
//     );
//     const decryptedBytes = await crypto.subtle.decrypt(
//       { name: "AES-CBC", iv: ivBytes },
//       key,
//       encryptedBytes
//     );
//     return decoder.decode(decryptedBytes);
//   } else {
//     throw new Error("Invalid operation");
//   }
// };

// export const encyrpt = async (textToEncrypt) => {
//   const response = await aesCrypt(textToEncrypt, "encrypt");
//   return response;
// };

// export const decrypt = async (encryptedText) => {
//   const response = await aesCrypt(encryptedText, "decrypt");
//   return response;
// };


// const ENCRYPT_URL = 'http://139.59.78.68:8083/encrypt';
// const DECRYPT_URL = 'http://139.59.78.68:8083/decrypt';


// export const encryptData = async (payload) => {
//   try {
//     const response = await axios.post(ENCRYPT_URL, payload, {
//       headers: { 'Content-Type': 'application/json' },
//     });
//     return response.data.data; // Encrypted string
//   } catch (error) {
//     console.error('Encryption failed:', error);
//     return null;
//   }
// };

// // Decrypt data
// export const decryptData = async (encryptedString) => {
//   try {
//     const response = await axios.post(DECRYPT_URL, { data: encryptedString }, {
//       headers: { 'Content-Type': 'application/json' },
//     });
//     return response.data; // Decrypted object
//   } catch (error) {
//     console.error('Decryption failed:', error);
//     return null;
//   }
// };


import axios from "axios";
import CryptoJS from "crypto-js";

// ==============================================
//  CONFIG: SINGLE KEY + SINGLE IV + SINGLE SALT
// ==============================================

const PASSPHRASE = "RTF127940DJSNBCB78484CNJDHDSD"; // Final passphrase to use

const IV_HEX = "f5adc9a3cfb2e47802f70144fef4e665";
const SALT_HEX = "f5adc9a3cfb2e47802f70144fef4e665";

const iv = CryptoJS.enc.Hex.parse(IV_HEX);
const salt = CryptoJS.enc.Hex.parse(SALT_HEX);

// ==============================================
//  AES ENCRYPT / DECRYPT FUNCTIONS (CryptoJS)
// ==============================================

export const aesCrypt = (text, operation) => {
  const key = CryptoJS.PBKDF2(PASSPHRASE, salt, {
    keySize: 256 / 32,
    iterations: 1000,
  });

  if (operation === "encrypt") {
    const encrypted = CryptoJS.AES.encrypt(text, key, {
      iv: iv,
      padding: CryptoJS.pad.Pkcs7,
    });
    return encrypted.toString();
  }

  if (operation === "decrypt") {
    const decrypted = CryptoJS.AES.decrypt(text, key, {
      iv: iv,
      padding: CryptoJS.pad.Pkcs7,
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
  }

  return "Invalid operation";
};

export const encryptLocal = (plainText) => {
  return aesCrypt(plainText, "encrypt");
};

export const decryptLocal = (encryptedText) => {
  return aesCrypt(encryptedText, "decrypt");
};

// ==============================================
//  SERVER ENCRYPTION API
// ==============================================

const ENCRYPT_URL = "http://139.59.78.68:8083/encrypt";
const DECRYPT_URL = "http://139.59.78.68:8083/decrypt";

export const encryptData = async (payload) => {
  try {
    const response = await axios.post(ENCRYPT_URL, payload, {
      headers: { "Content-Type": "application/json" },
    });
    return response.data.data;
  } catch (error) {
    console.error("Encryption failed:", error);
    return null;
  }
};

export const decryptData = async (encryptedString) => {
  try {
    const response = await axios.post(
      DECRYPT_URL,
      { data: encryptedString },
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Decryption failed:", error);
    return null;
  }
};

// ==============================================
//  GET AUTH TOKEN
// ==============================================

export const getAuthToken = () => {
  return (
    sessionStorage.getItem("authToken") ||
    localStorage.getItem("authToken")
  );
};
