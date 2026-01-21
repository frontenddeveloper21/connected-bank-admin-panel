import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { legalityListSuccess } from "../MerchantSlice";
import { fetchDetailsList, fetchLegalitySentForm } from "../../../utilities/axios";
import { ToastSuccess } from "../../../utilities/toast";

const SendForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((state) => state.login?.login?.token);
  const location = useLocation();
  const { midId } = location.state || {};
  console.log("MID ID:", midId);
  const FormList = useSelector((state) => state.merchant?.legalityList || []);

  const [formData, setFormData] = useState({
    businessName: "",
    executionDate: "",
    effectiveDate: "",
    merchantName: "",
    website: "",
    merchantBusiness: "",
    depositAmount: "",
    attn: "",
    email: "",
    upiChargesRs: "",
    debitCardChargesRs: "",
    walletChargesRs: "",
    creditCardChargesRs: "",
    setupCostRs: "",
    depositAmountRs: "",
    netBankingChargesRs: "",
    maintenanceCharges:"",
    securityDepositRs:"",
    entity: "",
    entityName: "",
    beneficiaryName: "",
    bankName: "",
    bankAccountHeld: "",
    accNumber: "",
    rtgsIFSC: "",
    neftIFSC: "",
    merchantOfficeAddress: "",
    merchantAddress: "",
    bankAddress: "",
    fromphone:"",
    fromname:"",
    fromemail:"",
    invityname:"",
    invityemail:"",
    sign:""
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    // Custom logic for specific fields
    if (name === "merchantName" && /[<>;]/.test(value)) {
      toast.error("Invalid characters in Merchant Name!");
      return;
    }

    if (name === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Invalid email format!");
      return;
    }

    if (name === "accNumber" && !/^\d*$/.test(value)) {
      toast.error("Account Number should contain only numbers!");
      return;
    }

    setFormData({
      ...formData,
      [name]: newValue,
    });
  };

  // const handleSubmit = (e) => {
  //   e.preventDefault();


  //   setLoading(true);

  //   // Simulate API submission
  //   setTimeout(() => {
  //     console.log("Form submitted successfully:", formData);
  //     toast.success("Form submitted successfully!");
  //     setLoading(false);
  //     resetForm();
  //   }, 2000);
  // };

  // Reset form after submission
  const resetForm = () => {
    setFormData({
      businessName: "",
      executionDate: "",
      effectiveDate: "",
      merchantName: "",
      website: "",
      merchantBusiness: "",
      depositAmount: "",
      attn: "",
      email: "",
      upiChargesRs: "",
      debitCardChargesRs: "",
      walletChargesRs: "",
      creditCardChargesRs: "",
      setupCostRs: "",
      depositAmountRs: "",
      netBankingChargesRs: "",
      maintenanceCharges:"",
      securityDepositRs:"",
      entity: "",
      entityName: "",
      beneficiaryName: "",
      bankName: "",
      bankAccountHeld: "",
      accNumber: "",
      rtgsIFSC: "",
      neftIFSC: "",
      merchantOfficeAddress: "",
      merchantAddress: "",
      bankAddress: "",
      fromphone:"",
      fromname:"",
      fromemail:"",
      invityname:"",
      invityemail:"",
      sign:""

    });
  };

  // Fetch API Data
  const fetchRoleList = async (token) => {
    try {
      const res = await fetchDetailsList(
        {
          mid: String(midId),
        },
        token,
        navigate
      );

      if (res && Array.isArray(res)) {
        console.log("API Response:", res);
        dispatch(legalityListSuccess(res));

        if (res.length > 0) {
          const apiData = res[0]; 
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      dispatch(legalityListSuccess([]));
    }
  };

  useEffect(() => {
    if (token && midId) {
      fetchRoleList(token);
    }
  }, [token]);
  useEffect(() => {
    if (FormList?.length > 0) {
      FormList.slice(1).forEach((apiData) => {
        setFormData((prevData) => ({
          ...prevData,
          businessName: apiData?.Business_Overview?.Merchant_Business || "",
          executionDate: apiData?.Date?.Effective_Date || "",
          effectiveDate: apiData?.Date?.Execution_Date  || "",
          merchantName: apiData?.Business_Overview?.Merchant_Name || "",
          sign: apiData?.Business_Overview?.Sign || "",
          website: apiData?.Business_Overview?.Website || "",
          merchantBusiness: apiData?.Business_Overview?.Merchant_Business || "",
          depositAmountRs: apiData?.charges?.Deposit_Amount_Rs || "",
          attn: apiData?.Business_Overview?.Attn || "",
          email: apiData?.Business_Overview?.Email || "",
          setupCostRs: apiData?.charges?.Setup_Cost_Rs  || "",
          maintenanceCharges: apiData?.charges?.Maintenance_Charges_Rs || "",
          creditCardChargesRs: apiData?.charges?.Credit_Card_Charges_Rs   || "",
          netBankingChargesRs: apiData?.charges?.Net_Banking_Charges_Rs   || "",
          securityDepositRs: apiData?.charges?.Security_Deposit_Rs   || "",
          debitCardChargesRs: apiData?.charges?.Debit_Card_Charges_Rs || "",
          upiChargesRs: apiData?.charges?.UPI_Charges_Rs || "",
          walletChargesRs: apiData?.charges?.Wallet_Charges_Rs || "",
          entity: apiData?.Business_Overview?.Entity          || "",
          entityName: apiData?.Business_Overview?.Entity_Name || "",
          beneficiaryName: apiData?.account_details?.Beneficiary_Name  || "",
          bankName: apiData?.account_details?.Bank_Name  || "",
          bankAccountHeld: apiData?.account_details?.Bank_Account_Held || "",
          accNumber: apiData?.account_details?.Acc_Number   || "",
          rtgsIFSC: apiData?.account_details?.RTGS_IFSC || "",
          neftIFSC: apiData?.account_details?.NEFT_IFSC || "",
          merchantOfficeAddress: apiData?.Business_Overview?.Merchant_Office_Address || "",
          merchantAddress: apiData?.Business_Overview?.Merchant_Address  || "",
          bankAddress: apiData?.account_details?.Bank_Address || "",
          fromphone: apiData?.invitees?.from?.phone || "",
          fromname: apiData?.invitees?.from?.name || "",
          fromemail: apiData?.invitees?.from?.email || "",
          invityname: apiData?.invitees?.To?.name || "",
          invityemail: apiData?.invitees?.To?.email || "",
        }));
      });
    }
  }, [FormList]);

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await fetchLegalitySentForm(
        {
          mid: String(midId),
          charges: {
            UPI_Charges_Rs: formData.upiChargesRs,
            Debit_Card_Charges_Rs: formData.debitCardChargesRs,
            Wallet_Charges_Rs: formData.walletChargesRs,
            Credit_Card_Charges_Rs: formData.creditCardChargesRs,
            Setup_Cost_Rs: formData.setupCostRs,
            Deposit_Amount_Rs: formData.depositAmount,
            Net_Banking_Charges_Rs: formData.netBankingChargesRs,
            Maintenance_Charges_Rs: formData.maintenanceCharges,
            Security_Deposit_Rs: formData.securityDepositRs,
        },    
          invitees: {
            from: {
              phone: formData.fromphone,
              name: formData.fromname,
              email: formData.fromemail,
          },  
          To: {
            phone: formData.fromphone,
            name: formData.invityname,
            email: formData.invityemail
           },
          },
          account_details: {
          Bank_Name: formData.bankName,
          NEFT_IFSC: formData.neftIFSC,
          Bank_Account_Held: formData.bankAccountHeld,
          Acc_Number: formData.accNumber,
          RTGS_IFSC: formData.rtgsIFSC,
          Bank_Address: formData.bankAddress,
          Beneficiary_Name: formData.beneficiaryName
        },
    
        Business_Overview: {
          Entity: formData.entity,
          Attn: formData.attn,
          Email: formData.email,
          Merchant_Name: formData.merchantName,
          Website: formData.website,
          Sign: formData.sign,
          Entity_Name: formData.entityName,
          Merchant_Office_Address: formData.merchantOfficeAddress,
          Merchant_Business: formData.merchantBusiness,
          Merchant_Address: formData.merchantAddress
      },
      Date: {
        Effective_Date: formData.effectiveDate,
        Execution_Date: formData.executionDate
      },
        },
        token,
        navigate
      );

      if (res.status_code === "200") {
        console.log("API Response:", res);
        dispatch(legalityListSuccess(res));
        ToastSuccess("Form submitted successfully");
        fetchRoleList(token,navigate)
      } else {
        toast.error("Something went wrong while fetching data");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      dispatch(legalityListSuccess([]));
    }
  };

  return (
    <div className="container mx-auto xl:px-10 px-5 py-10 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Merchant Form</h2>

      <form onSubmit={handleSubmit} className="space-y-8">
  {/* Business Overview Section */}
  <div>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {[
        "executionDate",
        "effectiveDate",
      ].map((key, index) => (
        <div key={index}>
          <label className="block text-sm font-medium text-gray-700 uppercase pb-2 text-left">
            {key.replace(/([A-Z])/g, " $1").trim()}
          </label>
          <input
            type="text"
            name={key}
            value={formData[key] || ""}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#392675]"
          />
        </div>
      ))}
    </div>
  </div>

  <div>
    <h3 className="text-xl font-semibold text-left text-gray-800 border-b pb-2 mb-4">Business Overview</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {[
        "businessName",
        "merchantName",
        "website",
        "email",
        "entity",
        "merchantBusiness",
        "entityName",
        "attn",
        "sign",
        "merchantOfficeAddress",
        "merchantAddress",
      ].map((key, index) => (
        <div key={index}>
          <label className="block text-sm font-medium text-gray-700 uppercase pb-2 text-left">
            {key.replace(/([A-Z])/g, " $1").trim()}
          </label>
          <input
            type={key.includes("email") ? "email" : "text"}
            name={key}
            value={formData[key] || ""}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#392675]"
          />
        </div>
      ))}
    </div>
  </div>

  <div>
    <h3 className="text-xl font-semibold text-gray-800 text-left border-b pb-2 mb-4">Bank Details</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {[
        "bankName",
        "accNumber",
        "rtgsIFSC",
        "neftIFSC",
        "bankAccountHeld",
        "beneficiaryName",
        "bankAddress",
      ].map((key, index) => (
        <div key={index}>
          <label className="block text-sm font-medium text-gray-700 uppercase pb-2 text-left">
            {key.replace(/([A-Z])/g, " $1").trim()}
          </label>
          <input
            type="text"
            name={key}
            value={formData[key] || ""}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#392675]"
          />
        </div>
      ))}
    </div>
  </div>

  <div>
    <h3 className="text-xl font-semibold text-left text-gray-800 border-b pb-2 mb-4">Charges</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {[
        "upiChargesRs",
        "debitCardChargesRs",
        "walletChargesRs",
        "creditCardChargesRs",
        "setupCostRs",
        "depositAmountRs",
        "netBankingChargesRs",
        "maintenanceCharges",
        "securityDepositRs",
      ].map((key, index) => (
        <div key={index}>
          <label className="block text-sm font-medium text-gray-700 uppercase pb-2 text-left">
            {key.replace(/([A-Z])/g, " $1").trim()}
          </label>
          <input
            type="text"
            name={key}
            value={formData[key] || ""}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#392675]"
          />
        </div>
      ))}
    </div>
  </div>

  <div>
    <h3 className="text-xl font-semibold text-left text-gray-800 border-b pb-2 mb-4">Invitees</h3>
    <h5 className="text-left text-lg pb-5">From: </h5>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {[
        "fromphone",
        "fromname",
        "fromemail",
      ].map((key, index) => (
        <div key={index}>
          <label className="block text-sm font-medium text-gray-700 uppercase pb-2 text-left">
            {key.replace(/([A-Z])/g, " $1").trim()}
          </label>
          <input
            type={key.includes("email") ? "email" : "text"}
            name={key}
            value={formData[key] || ""}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#392675]"
          />
        </div>
      ))}
    </div>

    <h5 className="text-left text-lg pb-5">To: </h5>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {[
        "invityname",
        "invityemail",
      ].map((key, index) => (
        <div key={index}>
          <label className="block text-sm font-medium text-gray-700 uppercase pb-2 text-left">
            {key.replace(/([A-Z])/g, " $1").trim()}
          </label>
          <input
            type={key.includes("email") ? "email" : "text"}
            name={key}
            value={formData[key] || ""}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#392675]"
          />
        </div>
      ))}
    </div>
  </div>
  {/* Submit Button */}
  <div className="flex justify-end mt-6">
        <button
          type="submit"
          className={`bg-[#392675] text-white px-6 py-2 rounded-md font-semibold ${
            loading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#392675]"
          }`}
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </div>
  
</form>

    </div>
  );
};

export default SendForm;
