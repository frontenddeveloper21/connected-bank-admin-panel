import React, { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchAccountManagerList, fetchLegalityCheck, fetchMerchantListingByStatus, updateAccountManager, updateBankAC } from "../../utilities/axios";
import { merchantListingSuccess, updateAccountManagerList } from "./MerchantSlice";
import { AxiosError } from "../../utilities/SessionExpiry";
import { ToastSuccess } from "../../utilities/toast";
import LoaderWrapper from "../../component/loader/LoaderWrapper";
import { AiOutlineClose } from "react-icons/ai";
import MaskEmailAdress from "../../component/Mask/MaskEmailAddress";
import MaskMobileNumber from "../../component/Mask/MaskMobileNumber";
import CustomSelect from "../../utilities/CustomSelect";

const status = {
  2: "Activated",
};

const Activated = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const token = useSelector((state) => state.login?.login?.token);
    const [selectedMerchant, setSelectedMerchant] = useState(null);
    const [bankAccountInput, setBankAccountInput] = useState("");
    const [isCheckboxChecked, setIsCheckboxChecked] = useState(false);
  const statusListing = useSelector((state) => state.merchant.statusListing);
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
  
  const handleForm = (mid) => navigate("/merchant/submitted/form", { state: { midId: mid } });
  //  const permissionIdraw = useSelector(
  //          (state) => state.auth.dashboardList?.permission_ids || "[]"
  //        );
     
  //        const permissionId = typeof permissionIdraw === "string"
  //        ? permissionIdraw.replace(/[\[\]']/g, "").split(",").map(Number)
  //        : [];
     
  // const hasPermission = permissionId.includes(47);
  const accountManagerOptions = useSelector((state) =>
      state.merchant.accountManagerList
        ?.slice(1) 
        ?.filter((item) => item.Ac_Ma_Status === "1") 
        ?.map((item) => ({
          label: item.Ac_Ma_Name,
          value: item.Ac_Ma_Id,
          status: item.Ac_Ma_Status,
        })) || []
    );
  const [loader, setLoader] = useState(false);
  const [pagination, setPagination] = useState({
    page: 0,
    totalCount: 0,
  });
  const [selectedManagers, setSelectedManagers] = useState();
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (token) {
      fetchAccountManagerOptions({ token });
      fetchMerchantListing({ token,page: pagination.page });
    }
  }, [ token,pagination.page]);

  const fetchMerchantListing = async ({
    token,
    activateStatus = "2",
    page,
    search,
  }) => {
    try {
      setLoader(true);
      const response = await fetchMerchantListingByStatus(
        {
          activate_status: activateStatus,
          page,
          search,
        },
        token,
        navigate,
      );
      console.log(response)
      if (response && Array.isArray(response)) {
        dispatch(merchantListingSuccess(response));
        setPagination((prevState) => ({
          ...prevState,
          totalCount: response[0]?.Total_Count || 0,
        }));
      } else {
        dispatch(merchantListingSuccess([]));
      }
    } catch (error) {
      dispatch(merchantListingSuccess([]));
      console.error(error);
      AxiosError(navigate, error)
    } finally {
      setLoader(false);
    }
  };

  const fetchAccountManagerOptions = async ({ token }) => {
    try {
      setLoader(true);
      const response = await fetchAccountManagerList(
        {
        },
        token,
        navigate
      );
      if (response && Array.isArray(response)) {
        dispatch(updateAccountManagerList(response));
      } else {
        dispatch(updateAccountManagerList([]));
      }
    } catch (error) {
      AxiosError(navigate, error)
      dispatch(updateAccountManagerList([]));
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  const assignAccountManager = async (mid) => {
    try {

      const selectedManager = selectedManagers && selectedManagers[mid];
      if (!selectedManager) {
        return;
      }

      const selectedOption = accountManagerOptions?.find(
        (item) => item?.value === selectedManager
      );

      const response = await updateAccountManager(
        {
          mid: String(mid),
          Ac_ma_id: selectedOption?.value,
        },
        token,
        navigate
      );
      if (response && Array.isArray(response)) {
        const message = response?.length > 1 && response[1]?.description;
        toast.success(message);
      }
    } catch (error) {
      AxiosError(navigate, error)
      console.error(error);
    } finally {
    }
  };

  const handlePreviousPage = () => {
    if (pagination.page > 0) {
      setPagination((prevState) => ({
        ...prevState,
        page: prevState.page - 1,
      }));
    }
  };

  const handleNextPage = () => {
    if (pagination.page < Math.ceil(pagination.totalCount / 30) - 1) {
      setPagination((prevState) => ({
        ...prevState,
        page: prevState.page + 1,
      }));
    }
  };

  const handleViewKyc = (mid) => {
    navigate(`/kyc/view/${mid}/activated`);
  };

  const handleViewKyc1 = (mid) => {
    navigate(`/kyc/action/${mid}/activated`);
  };

  const handleSelect = (mid, value) => {
    setSelectedManagers((prevState) => ({
      ...prevState,
      [mid]: value,
    })); 
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    const { value } = e?.target;
    if (!value) {
      setSearch("");
    } else {
      setSearch(value);
    }
  };

  const onSearch = (e) => {
    const onlyNumbersRegex = /^\d+$/;
    const alphaNumericRegex = /^[a-zA-Z0-9]+$/;
    e?.preventDefault();
    let data = {};
    if (onlyNumbersRegex.test(search)) {
      data.mid = search;
    } else if (alphaNumericRegex.test(search)) {
      data.business_name = search;
    } else data = undefined;
    fetchMerchantListing({
      token,
      page: pagination.page,
      search: data,
    });
  };

   const  UpdatedBankac = async () => {
        try {
          const response = await updateBankAC(
            {
              mid : String(selectedMerchant),
              description: bankAccountInput,
            },
            token,
            navigate
          );
    
          if (response && Array.isArray(response)) {
            console.log('updated BANK AC', response);
            if (response?.[1]?.Status === "200") {
              toast.success(response[1].Msg);
              setIsSidebarOpen(false)
              setIsCheckboxChecked(true)
              setBankAccountInput("")
            }
          } else {
          }
        } catch (error) {
          console.error(error);
        }
      };

  const onPressEnter = (e) => {
    const { code } = e;
    if (code === "Enter") onSearch();
  };

  const handleClear = () => {
    setSearch("");
    fetchMerchantListing({ token, page: pagination.page });
  };

  const fetchLegalityCheckList = async (mid) => {
      try {
        setLoader(true);
        const response = await fetchLegalityCheck(
          { mid: String(mid),
           },
           token, 
           navigate
        );
        if(response.status_code  === "200"){
            ToastSuccess(response.Msg)
        }
        // dispatch(updateAccountManagerList(response || []));
      } catch (error) {
        AxiosError(navigate, error);
        // dispatch(updateAccountManagerList([]));
      } finally {
        setLoader(false);
      }
    };

  return (
    <LoaderWrapper isLoading={loader}>
      <div className="">
        <div className="tableHeader__section flex items-center justify-between px-5">
          <span className="tableHeader__title block">ACTIVE - MERCHANTS</span>
          <div className="search__container flex items-center px-4">
            <input
              type="text"
              placeholder="Search MID / Business Name"
              className="border rounded py-1 px-2"
              value={search}
              onChange={handleSearch}
              onKeyUp={onPressEnter}
            />
            {search && (
              <button
                onClick={handleClear}
                className="text-white hover:text-gray-300 focus:outline-none"
              >
                <AiOutlineClose size={20} />
              </button>
            )}
            <button
              style={{ color: "#fff" }}
              className="ml-2"
              onClick={onSearch}
            >
              <FiSearch />
            </button>
          </div>
        </div>
        <div className="tableList__container mt-16">
          {loader ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th className="uppercase">S.no</th>
                  <th className="uppercase">created at</th>
                  <th className="uppercase">activated at</th>
                  <th className="uppercase">Company Name</th>
                  <th className="uppercase">Email</th>
                  <th className="uppercase">Mobile Number</th>
                  <th className="uppercase">kyc status</th>
                  <th className="uppercase">ac manager</th>
                  <th className="uppercase">settlement</th>
                  <th className="uppercase">services</th>
                  <th className="uppercase">actions</th>
                  <th className="uppercase">agreement</th>
                </tr>
              </thead>
              <tbody>
                {statusListing?.length > 0 ? (
                  statusListing?.slice(1).map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{item?.createdAt}</td>
                      <td>{item?.activationDate}</td>
                      <td>
                          <span className="block text-center">
                            {item?.businessName}
                          </span>
                      </td>

                      <td>
                          <span className="block text-center">
                            {MaskEmailAdress(item?.email)}
                          </span>
                      </td>

                      <td>
                          <span className="block text-center">
                             {MaskMobileNumber(item?.mobile)}
                          </span>
                      </td>
                      <td>
                        {item?.activate_status && (
                          <span className="inline-block py-1 px-2 text-white bg-green-500 rounded">
                            {status[item?.activate_status]}
                          </span>
                        )}
                      </td>
                      <td>
                        {permission?.some((mod) => mod.module_id === 62 &&
                               mod.permissions?.some((perm) => perm.permission_id === 247)) ?  ( 
   <div className="flex flex-col items-center">
    <div className={`w-44 ${item.Ac_Ma_Status === "0" ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      <CustomSelect
        options={accountManagerOptions}
        onChange={(value) => handleSelect(item?.mid, value)}
        value={item?.ac_manager_id}
        disabled={item.Ac_Ma_Status === "0"} 
      />
    </div>
    <button
      className={`flex items-center bg-gray-300 text-gray-700 rounded my-2 w-fit px-2 py-1 ${item.Ac_Ma_Status === "0" ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}
      onClick={() => assignAccountManager(item?.mid)}
      disabled={item.Ac_Ma_Status === "0"}
    >
      <FaPlus className="mr-1" />
      Assign
    </button>
  </div> ) : item?.ac_manager_id }
</td>
                      <td>
                        {permission?.some((mod) => mod.module_id === 62 &&
                               mod.permissions?.some((perm) => perm.permission_id === 247)) ?  ( 
                      <button
                        className="bg-blue-600 text-white py-1 px-3 rounded-sm"
                        onClick={() => {
                          setSelectedMerchant(item?.mid);
                          setBankAccountInput("");
                          setIsSidebarOpen(true);
                        }}
                      >
                        Update Bank AC
                      </button>  ) : (<span>-</span>) }
                      </td>
                      <td>
  <div className="flex flex-col justify-center gap-2">{item?.services?.includes("Payout") && (
    <span className="bg-orange-500 text-white py-1 px-1 rounded mr-1">
      Payout
    </span>
  )}
  {item?.services?.includes("Collection") && (
    <span className="bg-purple-900 text-white py-1 px-1 rounded">
      Collection
    </span>
  )}</div>
</td>
                      <td>
         <div className="flex flex-col">
                {permission?.some((mod) => mod.module_id === 62 &&
                               mod.permissions?.some((perm) => perm.permission_id === 247)) ?  ( 
                        <button
                         onClick={() => handleViewKyc1(item?.mid)}
                         className="bg-rose-500 px-3 py-1 rounded text-white my-2">
                          Action
                        </button> ) : (<span>-</span>) }
                        {permission?.some((mod) => mod.module_id === 62 &&
                               mod.permissions?.some((perm) => perm.permission_id === 247)) ?  ( 
                        <button
                          className="bg-green-500 px-3 py-1 rounded text-white"
                          onClick={() => handleViewKyc(item?.mid)}
                        >
                          View
                        </button> ) : (<span>-</span>) }
                        </div>
                      </td>
                      <td>
                      {item.agreement_submission_status === "0" ? (
  permission?.some(
    (mod) =>
      mod.module_id === 62 &&
      mod.permissions?.some((perm) => perm.permission_id === 247)
  ) ? (
    <button
      onClick={() => handleForm(item?.mid)}
      className="bg-blue-600 py-1 px-3 text-white rounded-md"
    >
      Send
    </button>
  ) : (
    <span>-</span>
  )
) : null}
                      {item.agreement_submission_status === "1" && (
                        <button className="bg-green-700 py-1 px-3 text-white rounded-md">Completed</button>
                      )}
                      {item.agreement_submission_status === "2" && (
                        <div className="flex flex-col justify-center gap-0.5">
                           {permission?.some((mod) => mod.module_id === 62 &&
                               mod.permissions?.some((perm) => perm.permission_id === 247)) ?  ( 
                          <button onClick={() => fetchLegalityCheckList(item?.mid)} className="bg-[#392675] py-1 px-3 text-white rounded-md mb-1">Check</button>) : (<span>-</span>) }
                          <button className="bg-orange-600 py-0.5 px-1 text-white rounded-md">Processing</button>
                        </div>
                      )}
                    </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10" className="text-center py-4">
                      No Data Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        {statusListing?.length > 0 && (
          <div className="flex justify-center items-center my-4">
            <button
              className="bg-gray-500 text-white px-3 py-1 rounded mr-4 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handlePreviousPage}
              disabled={pagination.page === 0}
            >
              Previous
            </button>
            <span>
              Page {pagination.page + 1} of{" "}
              {Math.ceil(pagination.totalCount / 30)}
            </span>
            <button
              className="bg-gray-500 text-white px-3 py-1 rounded ml-4 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleNextPage}
              disabled={
                pagination.page === Math.ceil(pagination.totalCount / 30) - 1
              }
            >
              Next
            </button>
          </div>
        )}


        {isSidebarOpen && (
                  <div className="fixed top-0 updatebank_sidebar  z-[2000] right-0 w-96 h-full bg-white shadow-lg p-6 overflow-auto">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-lg font-bold">Update Bank Account</h2>
                      <button onClick={() => setIsSidebarOpen(false)}>
                        <AiOutlineClose size={24} />
                      </button>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium">Description</label>
                      <textarea
                        type="text"
                        value={bankAccountInput}
                        onChange={(e) => setBankAccountInput(e.target.value)}
                        className="w-full h-40 border px-3 py-2 rounded mt-1"
                        placeholder="Description"
                      />
                    </div>
                    <div className="mb-4 flex items-center space-x-2">
              <input
                type="checkbox"
                id="confirmation"
                checked={isCheckboxChecked}
                onChange={(e) => setIsCheckboxChecked(e.target.checked)}
              />
              <label htmlFor="confirmation" className="text-sm">
                I confirm the above bank details are correct
              </label>
            </div>
            <button
              className={`py-2 px-4 rounded w-full ${
                isCheckboxChecked ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
              onClick={UpdatedBankac}
              disabled={!isCheckboxChecked}
            >
              Submit
            </button>
                  </div>
                  
                )}
      </div>
    </LoaderWrapper>
  );
};

export default Activated;
