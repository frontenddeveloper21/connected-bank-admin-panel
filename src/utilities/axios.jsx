import axios  from "axios";
import { AppKeys } from "./AppKeys";
import { AxiosError } from "./SessionExpiry";
import axiosInstance, { axiosFile, axiosInstanceConfig, axiosInstanceSelect } from "./Api.config";
import { useSelector } from "react-redux";

const getAuthToken = () => {
    return sessionStorage.getItem("authToken") || localStorage.getItem("authToken")
}


export const registerUser = async (data) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      baseURL: "https://master-login-v1.haodapay.com",
      url: "/auth/users",
      data,
    });
    return response.data;
  } catch (error) {
    return error;
  }
};

export const logoutApi = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/master/logout",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const generateToken = async (data) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      baseURL: "https://master-login-v1.haodapay.com",
      url: "/auth/login",
      data,
    });
    return response.data;
  } catch (error) {
    return error;
  }
};

export const fetchMerchantListingByStatus = async ( data, token, navigate ) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/status",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};



export const AxiosPost = async(
    apiname,
    payload,
    navigate
) => {

    const token = getAuthToken()
    console.log(token);
    
    try {
        const headers = {
        accesskey: AppKeys.ACCESSKEY,
        accesstoken: token,
        "Content-Type": "application/json",
    }

    return axios.post(AppKeys.APPURL + apiname, payload, {
        headers,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
    })
    }catch (error) {
    AxiosError(navigate, error)
    return null;
  }
} 

export const AxiosGet = async(
    apiname,
    payload,
    navigate
) => {

    const token = getAuthToken()
    console.log(token);
    
    try {
        const headers = {
        accesskey: AppKeys.ACCESSKEY,
        accesstoken: token,
        "Content-Type": "application/json",
    }

    return axios.get(AppKeys.APPURL + apiname, payload, {
        headers,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
    })
    }catch (error) {
    AxiosError(navigate, error)
    return null;
  }
} 

export const AxiosPost1 = async(
    apiname,
) => {

    const token = getAuthToken()
    console.log(token);

    const headers = {
        accesskey: AppKeys.ACCESSKEY,
        accesstoken: token,
        "Content-Type": "application/json",
    }

    return axios.post(AppKeys.APPURL + apiname, {
        headers,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
    })
} 


export const AxiosPost2 = async(
    apiname,
    payload,
    navigate
) => {

    const token = getAuthToken()
    console.log(token);

    try {
         const headers = {
            accesskey: AppKeys.ACCESSKEY,
        accesstoken: token,
        "Content-Type": "application/json",
        }

    return axios.post(apiname, payload, {
        headers,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
    })
    } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
} 


export const fetchAccountManagerList = async ( data, token, navigate ) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/Ac_manager/list",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const updateAccountManager = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "PUT",
      url:"/Ac_manager/list/Ac_manager_update",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const fetchLegalityCheck = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/leegality/status/check",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const updateBankAC = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "PUT",
      url: "/api/bank/ac/update",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};


export const fetchSalesLeadsList = async (token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "GET",
      url: "/api/admin/sales/users",
      headers: {
        token
      },
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const SalesLeadsAddList = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "POST",
      url: "/api/lead/users/add",
      headers: {
        token
      },
       data: payload 
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const SalesExecutiveList = async (url, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "GET",
      url: `/api/lead/users/list${url}`,
      data: url,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const ExecutiveStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "POST",
      url: "/api/lead/users/status",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const VendorListUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/accounts/vendor/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const VendorListAdd = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/accounts/vendor/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const VendorList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/accounts/vendor/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};


export const InvoiceListUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/accounts/invoice/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const InvoiceListAdd = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/accounts/invoice/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const LegerList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/accounts/leger/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};


export const LegerListUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/accounts/leger/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const LegerListAdd = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/accounts/leger/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const TDSListAdd = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/accounts/tds/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const TDSListUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/accounts/tds/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const GSTListUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/accounts/gst/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const GSTList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/accounts/gst/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const TDSList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/accounts/tds/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};


export const reportManagerStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "POST",
      url: "/api/lead/users/manager",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const executiveRoleUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "POST",
      url: "/api/lead/users/role",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const managerAddLeads = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "POST",
      url: "/api/add/lead",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const managerLeads = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "GET",
      url: "/api/list/leads",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const fetchDashboardLeads = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstanceConfig({
      method: "GET",
      url: `/api/list/leads${url}`,
      data: bodyData,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const managerLeadsStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "POST",
      url: "/api/update/lead/status",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const managerUpdateManager = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "POST",
      url: "/api/update/lead/manager",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const LeadsDetails = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "GET",
      url: "/api/list/leads",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const fetchViewKycStatus = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/status/kyc/view",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const kycApprovalandRejected = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "PUT",
      url: AppKeys.KYCAPPROVEREJECT,
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const fetchPayoutIp = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/ip/payout/list",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const updatePayoutIp = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "PUT",
      url: "/ip/payout/update",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const fetchBlackListIp = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/ip/blocklist/list",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const removeBlackListIp = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "PUT",
      url: "/ip/Removeblocklist",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const fetchJioIpList = async( data, token, navigate ) => {
  try{
    const res = await axiosInstance({
      method: "POST",
      url: AppKeys.JIOIP,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const fetchJioUpdateIp = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "PUT",
      url: "/ip/collection/update",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const allPermissionList = async(data, token, navigate) => {
  try{
    const res = await axiosInstance({
      method: "POST",
      url: "/master/all/permission",
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const allRoles = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/master/roles",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const RemoveRoles = async( data, token, navigate ) => {
  try{
    const res = await axiosInstance({
      method: "PUT",
      url: AppKeys.REMOVEROLESLIST,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const allUsersList = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/master/users",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const removeUser = async(data, token, navigate) => {
  try{
    const res = await axiosInstance({
      method: "PUT",
      url: AppKeys.REMOVEUSERLIST,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const removePermission = async( data, token, navigate) => {
  try{
    const res = await axiosInstance({
      method: "PUT",
      url: AppKeys.REMOVEPERMISSION,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const addPermission = async(token, data, navigate) => {
  try{
    const res = await axiosInstance({
      method: "POST",
      url: AppKeys.ADDPERMISSION,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const updatePermission = async(token, data, navigate) => {
  try{
    const res = await axiosInstance({
      method: "PUT",
      url: AppKeys.UPDATEPERMISSION,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const SidebarPermissions = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceSelect({
      method: "POST",
      url: "/auth/user/permissions",
      data: payload,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

// export const addRoles = async( token, data, navigate ) => {
//   try{
//     const res = await axiosInstance({
//       method: "POST",
//       url: AppKeys.ADDROLES,
//       headers: {
//         token
//       },
//       data
//     })
//     return res.data
//   }catch(error){
//     AxiosError(navigate, error)
//     return null
//   }
// }

export const updateRoleApi = async( token, data, navigate ) => {
  try{
    const res = await axiosInstance({
      method: "PUT",
      url: AppKeys.UPDATEROLES,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const fetchMerchantListingStatus = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/status/assign",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const supportUserList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/support/users/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const supportAddUsers = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/users/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const SupportUsersStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/users/status",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const SupportUsersRoleUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/users/role",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const supportReportManagerStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/users/manager",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const supportTicketList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/support/tickets/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const axisMerchantList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/axis/connecter/merchant/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const axisBeneList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/axis/connecter/bene/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const axisTransList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/axis/connecter/trans/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const supportAddTickets = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/tickets/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const SupportTicketStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/tickets/status",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const SupportTicketAssignedUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/tickets/assign",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const supportTaskList = async (url, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/support/task/list${url}`,
      data: url,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const SupportTaskStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/task/status",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const supportAddTask = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/task/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const supportTaskReportManagerUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/support/task/assign",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketingUserList = async (url, token, navigate, bodyData= {} ) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/market/users/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketingAddUsers = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/market/users/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketUsersStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/market/users/status",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketUsersRoleUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/market/users/role",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketReportManagerStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/market/users/manager",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const MarketingTaskList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/task/list${url}`,  // this can contain ?page=1&size=10 etc.
      data: bodyData,               // pass telemetry or any other data here
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};


export const InvoiceList = async (url, token, navigate, bodyData = {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/accounts/invoice/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};


export const marketingAddTask = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/task/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketingTaskStatusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/task/status",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketingTaskAssignUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/task/assign",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketingLeadList = async (url, token, navigate, bodyData={}) => {
  try {
    const response = await axiosInstanceConfig({
      method: "GET",
      url: `/api/list/leads${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketingAddLeads = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceConfig({
      method: "POST",
      url: "/api/add/lead",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketingBudgetList = async (url, token, navigate,bodyData= {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/market/budget/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const marketingAddBudget = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/market/budget/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const uploadBulkLead = async (payload, token, navigate) => {
  try {
    const response = await axiosFile({
      method: "POST",
      url: "/api/bulk/upload/lead",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const budgetUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/market/budget/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const auditLogsList = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/master/audit/logs",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const fetchProfile = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/master/users/profile",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const updateProfilePass = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "PUT",
      url: "/master/users/password/update",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const rejectReason = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/status/kyc/reject/reason",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const fetchDetailsList = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: AppKeys.LEGALITYDETAILSLIST,
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const fetchLegalitySentForm = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/leegality/details/sent",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const userModuleList = async (url, token, navigate,bodyData= {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/usermanagement/module/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const merchantModuleList = async (url, token, navigate,bodyData= {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/merchant/module/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const addMerchantModules = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/merchant/module/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const addFileIcon = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/file/upload",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};


export const addModules = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/usermanagement/module/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const updateModules = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/usermanagement/module/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const updateMerchantModules = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/merchant/module/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};
export const userDepartmentList = async (url, token, navigate,bodyData= {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/usermanagement/dept/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const addDepatment = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/usermanagement/dept/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const updateDepartment = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/usermanagement/dept/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const userRoleList = async (url, token, navigate,bodyData= {}) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: `/api/usermanagement/role/list${url}`,
      data: bodyData,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const addRoles = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/usermanagement/role/add",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const updateRole = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/usermanagement/role/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const RoleList = async (url, token, navigate) => {
  try {
    const response = await axiosInstanceSelect({
      method: "POST",
      url: `/auth/register/select`,
      data: url,
      headers: {
        token
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const addUserApi = async (payload, token, navigate) => {
  try {
    const response = await axiosInstanceSelect({
      method: "POST",
      url: "/auth/register",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

// export const userManageUserList = async (payload, token) => {
//   try {
//     return await axiosInstanceSelect({
//       method: "POST",
//       url: "/auth/user/list",
//       data: payload,
//        headers: {
//         Authorization: `Bearer ${token}`, // ✅ required by most APIs
//       },
//     });
//   } catch (error) {
//     throw error; // Let the caller (fetchUsersList) handle navigation/logging
//   }
// };

export const userManageUserList = async (url, token, navigate,bodyData= {}) => {
  try {
    const response = await axiosInstanceSelect({
      method: "POST",
      url: `/auth/user/list${url}`,
      data: bodyData,
      headers: {
        Authorization: `Bearer ${token}`, 
      },
    });

    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const updateUserStatus = async (payload, token) => {
  try {
    return await axiosInstanceSelect({
      method: "POST",
      url: "/auth/user/status",
      data: payload,
       headers: {
        Authorization: `Bearer ${token}`, // ✅ required by most APIs
      },
    });
  } catch (error) {
    throw error; // Let the caller (fetchUsersList) handle navigation/logging
  }
};

export const updateUserList = async (payload, token) => {
  try {
    return await axiosInstanceSelect({
      method: "POST",
      url: "/auth/user/update",
      data: payload,
       headers: {
        Authorization: `Bearer ${token}`, // ✅ required by most APIs
      },
    });
  } catch (error) {
    throw error; // Let the caller (fetchUsersList) handle navigation/logging
  }
};

export const updateRolePermissions = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/usermanagement/role/permission/update",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const updateRoles = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/usermanagement/role/update",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const editRates = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/sbi/payout/merchants/markup",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const fetchSbiMerchant = async (data, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/sbi/payout/merchants",
      headers: {
        token,
      },
      data,
    });
    return response.data;
  } catch (error) {
    AxiosError(navigate, error)
    return null;
  }
};

export const sbiMerchantBulkFlagUpdate = async( data, token, navigate ) => {
  try{
    const res = await axiosInstance({
      method: "PUT",
      url: AppKeys.SBIMERCHANTBULKUPDATE,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const sbiMerchantLimit = async(data, token, navigate) => {
  try{
    const res = await axiosInstance({
      method: "POST",
      url: AppKeys.SBILIMITUPDATE,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const sbiMerchantUpdate = async( data, token, navigate ) => {
  try{
    const res = await axiosInstance({
      method: "PUT",
      url: AppKeys.SBIMERCHANTUPDATE,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

export const axisMerchantStatusUpdate = async( data, token, navigate ) => {
  try{
    const res = await axiosInstance({
      method: "POST",
      url: AppKeys.AXISMERCHANTSTATUSUPDATE,
      headers: {
        token
      },
      data
    })
    return res.data
  }catch(error){
    AxiosError(navigate, error)
    return null
  }
}

// axis connected bank

// export const axisMerchantList = async (payload, token, navigate) => {
//   try {
//     const response = await axiosInstance({
//       method: "POST",
//       url: "/api/axis/connecter/merchant/list",
//       data: payload,
//       headers: {
//         token
//       },
//     });
//     return response;
//   } catch (error) {
//     AxiosError(navigate, error);
//     return null;
//   }
// };

export const generateKey = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/axis/connecter/merchant/generatekey",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const statusUpdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/api/axis/connecter/merchant/status",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

// UPDATE API
export const updateApi = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const insertApi = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/insert",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const fetchUTIupdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/fetch",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};

export const updateUTIupdate = async (payload, token, navigate) => {
  try {
    const response = await axiosInstance({
      method: "POST",
      url: "/update",
      data: payload,
      headers: {
        token
      },
    });
    return response;
  } catch (error) {
    AxiosError(navigate, error);
    return null;
  }
};