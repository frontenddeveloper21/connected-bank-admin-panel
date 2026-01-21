import React, { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchAccountManagerList, fetchMerchantListingByStatus } from "../../utilities/axios";
import { merchantListingSuccess, updateAccountManagerList } from "./MerchantSlice";
import { AxiosError } from "../../utilities/SessionExpiry";
import LoaderWrapper from "../../component/loader/LoaderWrapper";
import { AiOutlineClose } from "react-icons/ai";
import maskEmail from "../../utilities/MaskEmail";
import maskMobileNumber from "../../utilities/MaskPhonenumber";
import CustomSelect from "../../utilities/CustomSelect";

const status = {
  4: "Rejected",
};

const Rejected = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = useSelector((state) => state.login?.login?.token);
  const statusListing = useSelector((state) => state.merchant.statusListing);
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);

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
  const [search, setSearch] = useState("");  // search state to track the search query

  const handleViewKyc = (mid) => {
    navigate(`/kyc/rejected-View/${mid}/rejected`);
  };

  useEffect(() => {
    if (token) {
      fetchAccountManagerOptions({ token });
      fetchMerchantListing({ token, page: pagination.page });
    }
  }, [pagination.page, token]);

  useEffect(() => {
    if (search.trim() === "") {
      fetchMerchantListing({ token, page: pagination.page });  
    } else {
      onSearch(); 
    }
  }, [pagination.page, token]);  

  const fetchMerchantListing = async ({
    token,
    activateStatus = "4",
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
        navigate
      );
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
      AxiosError(navigate, error)
      dispatch(merchantListingSuccess([]));
      console.error(error);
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

  const handleSelect = (mid, value) => {
    setSelectedManagers((prevState) => ({
      ...prevState,
      [mid]: value,
    }));
  };

  const handleSearch = (e) => {
    const { value } = e.target;
    setSearch(value);  // Update search state when the input value changes
  };

  const onSearch = () => {
    const onlyNumbersRegex = /^\d+$/;
    const alphaNumericRegex = /^[a-zA-Z0-9]+$/;
    let data = {};
    if (onlyNumbersRegex.test(search)) {
      data.mid = search;
    } else if (alphaNumericRegex.test(search)) {
      data.business_name = search;
    } else {
      data = undefined; 
    }
    fetchMerchantListing({
      token,
      page: pagination.page,
      search: data, // Passing search data
    });
  };

  const onPressEnter = (e) => {
    const { code } = e;
    if (code === "Enter") {
      onSearch(e);  // Trigger search on "Enter"
    }
  };

  const handleClear = () => {
    setSearch("");  // Clear the search input
    fetchMerchantListing({ token, page: pagination.page });  // Refetch merchants without search criteria
  };

  const handleReject = ( mid ) => {
    console.log(mid);
    
    navigate(`/kyc/rejected-View/${mid}/rejected`,{
      state: {
        midId : mid
      }
    })
  }
  

  return (
    <LoaderWrapper isLoading={loader}>
      <div>
        <div className="">
          <div className="tableList__container">
            <div className="tableHeader__section flex items-center justify-between p-5">
            <span className="tableHeader__title block">
              REJECTED - MERCHANTS
            </span>
            <div>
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
          </div>
            <table>
              <thead>
                <tr>
                  <th className="uppercase">S.no</th>
                  <th className="uppercase">Created at</th>
                  <th className="uppercase">Company Name</th>
                  <th className="uppercase">Email</th>
                  <th className="uppercase">Mobile Number</th>
                  <th className="uppercase">AC Manager</th>
                  <th className="uppercase">Notify</th>
                  <th className="uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                {statusListing?.length > 0 ? (
                  statusListing?.slice(1).map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{item?.createdAt}</td>
                      <td>{item?.businessName}</td>
                      <td>{maskEmail(item?.email || "-")}</td>
                      <td>
                        {maskMobileNumber(item?.mobile || "-")}
                      </td>
                      <td>
                        {item?.activate_status && (
                          <span className="inline-block py-1 px-2 text-white bg-red-500 rounded">
                            {status[item?.activate_status]}
                          </span>
                        )}
                      </td>
                      <td>
                         {permission?.some((mod) => mod.module_id === 62 &&
                               mod.permissions?.some((perm) => perm.permission_id === 247)) ?  ( 
                        <div className="flex flex-col items-center">
                          <div className="w-44">
                            <CustomSelect
                              options={accountManagerOptions}
                              onChange={(value) =>
                                handleSelect(item?.mid, value)
                              }
                              value={item?.ac_manager_id}
                            />
                          </div>
                          <button
                            className="flex items-center bg-gray-300 text-gray-700 rounded my-2 w-fit px-2 py-1"
                            onClick={() => assignAccountManager(item?.mid)}
                          >
                            <FaPlus className="mr-1" />
                            Assign
                          </button>
                        </div> ) : item?.ac_manager_id }
                      </td>
                      <td>
                         {permission?.some((mod) => mod.module_id === 62 &&
                               mod.permissions?.some((perm) => perm.permission_id === 245)) ?  ( 
                        <button
                          className="bg-green-500 px-3 py-1 rounded text-white"
                          onClick={() => handleViewKyc(item?.mid)}
                        >
                          <span onClick={() => handleReject(item?.mid)}>View</span>
                        </button> ) : (<span>-</span>) } 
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
        </div>
      </div>
    </LoaderWrapper>
  );
};

export default Rejected;
