import React, { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ToastSuccess } from "../../utilities/toast";
import DeleteModal from "./Modal/SuccessModal";
import SuccessModal from "./Modal/SuccessModal";
import { payoutIpSuccess } from "./IpSecuritySlice";
import { fetchPayoutIp } from "../../utilities/axios";
import { FaBan, FaCheck, FaTrash } from "react-icons/fa6";
import { MdApproval, MdOutlineApproval } from "react-icons/md";
import { AiOutlineCheckCircle } from "react-icons/ai";

const PayoutIP = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((state) => state.login?.login?.token);
  const payoutIpListing = useSelector((state) =>
    state.ipSecurity.payoutIpListing
      ? state.ipSecurity.payoutIpListing?.slice(1)
      : []
  );

  const [loader, setLoader] = useState(false);
  const [pagination, setPagination] = useState({
    page: 0, 
    totalCount: 0,
  });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [selectedIp, setSelectedIp] = useState({ status: "", ip: "" });
  const [search, setSearch] = useState("");

  
  useEffect(() => {
    if (token) {
      fetchIpPayoutListing({ token, search, page: pagination.page });
    }
  }, [token, pagination.page]);

 
  const fetchIpPayoutListing = async ({ token, search, page }) => {
    try {
      setLoader(true);
      const response = await fetchPayoutIp(
        {
          page,
          search,
        },
        token,
        navigate
      );

      if (response && Array.isArray(response)) {
        dispatch(payoutIpSuccess(response));
        setPagination((prevState) => ({
          ...prevState,
          totalCount: response[0]?.Total_Count || 0,
        }));
      } else {
        dispatch(payoutIpSuccess([]));
      }
    } catch (error) {
      dispatch(payoutIpSuccess([]));
      console.error(error);
    } finally {
      setLoader(false);
    }
  };


  const updatePayoutIpAddress = async ({ token, ip, status }) => {
    try {
      setLoader(true);
      const response = await updatePayoutIp(
        {
          ip,
          status,
          telemetry : await gettelemetry(),
        },
        token,
        navigate
      );
      if (response && Array.isArray(response)) {
        const message = response?.length > 1 && response[1]?.description;
        ToastSuccess(message);
        fetchIpPayoutListing({ token, search, page: pagination.page });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoader(false);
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


  const openDeleteModal = (status, ip) => {
    setIsDeleteModalOpen(true);
    setSelectedIp({ status, ip });
  };
  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedIp({ status: "", ip: "" });
  };

  const openSuccessModal = (status, ip) => {
    setIsSuccessModalOpen(true);
    setSelectedIp({ status, ip });
  };
  const closeSuccessModal = () => {
    setIsSuccessModalOpen(false);
    setSelectedIp({ status: "", ip: "" });
  };


  const handleRemoveIp = async () => {
    await updatePayoutIpAddress({
      token,
      status: selectedIp?.status,
      ip: selectedIp?.ip,
    });
    closeDeleteModal();
  };

  const handleApproveIp = async () => {
    await updatePayoutIpAddress({
      token,
      status: selectedIp?.status,
      ip: selectedIp?.ip,
    });
    closeSuccessModal();
  };

  
  const handleSearch = (e) => {
    const { value } = e?.target;
    setSearch(value || ""); 
  };

  
  const onSearch = (e) => {
    e?.preventDefault();
    const onlyNumbersRegex = /^\d+$/;
    const numbersWithDot = /^[0-9.]+$/;

    let data = {};
    if (onlyNumbersRegex.test(search)) {
      data.mid = search;
    } else if (numbersWithDot.test(search)) {
      data.ip = search;
    } else {
      data = undefined;
    }

    setPagination((prevState) => ({
      ...prevState,
      page: 0, 
    }));

    fetchIpPayoutListing({
      token,
      search: data,
      page: 0,
    });
  };

  
  const onPressEnter = (e) => {
    if (e.code === "Enter") onSearch(e);
  };

  
  const handleClear = () => {
    setSearch("");
    setPagination((prevState) => ({
      ...prevState,
      page: 0,
    }));
    fetchIpPayoutListing({ token, search: "", page: 0 });
  };

  return (
    <div>
      <div className="tables__viewContainer mt-5">
      
        <div className="tableHeader__section flex items-center justify-between">
          <span className="tableHeader__title block">
            Cloudflare Whitelisted IPs (Payouts)
          </span>
          <div>
            <div className="search__container flex items-center px-4">
              <input
                type="text"
                placeholder="Search IP..."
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

     
        <div className="tableList__container mt-16">
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>IP</th>
                <th>Comment</th>
                <th>Status</th>
                <th>Created On</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {payoutIpListing?.length > 0 ? (
                payoutIpListing.map((item, index) => (
                  <tr key={index}>
                    <td>{index + 1 + pagination.page * 30}</td>
                    <td>{item?.IP}</td>
                    <td>
                      {item?.Mid}
                      {item?.Mid && item?.business_name && ":"}&nbsp;
                      {item?.business_name}
                    </td>
                    <td>
                      {item?.status === "1" ? (
                        <span className="inline-block py-1 px-2 text-green-500 rounded">
                          <AiOutlineCheckCircle className="text-2xl" />
                        </span>
                      ) : (
                        (item?.status === "2" || item?.status === "3") && (
                          <span className="inline-block py-1 px-2 text-red-500 text-xl rounded">
                            {item?.status === "2"
                              ? <FaTrash />
                              : item?.status === "3" && <FaBan />}
                          </span>
                        )
                      )}
                    </td>
                    <td>{item?.created_at}</td>
                    <td>
                      {item?.status === "0" && (
                        <button
                          className="w-full text-green-500 px-3 py-1 rounded mb-1"
                          onClick={() => openSuccessModal("1", item?.IP)}
                        >
                          <AiOutlineCheckCircle className="text-2xl" />
                        </button>
                      )}
                      {item?.status === "1" && (
                        <div className="">
                          <button
                            className="w-full text-red-500 rounded mb-1"
                            onClick={() => openDeleteModal("3", item?.IP)}
                          >
                            <FaBan className="text-xl" />
                          </button>
                          <button
                            className="w-full text-red-500 rounded"
                            onClick={() => openDeleteModal("2", item?.IP)}
                          >
                            <FaTrash className="text-xl" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No Data Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

  
        {payoutIpListing?.length > 0 && (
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

     
      <DeleteModal
        isOpen={isDeleteModalOpen}
        closeModal={closeDeleteModal}
        title={
          selectedIp?.status === "3"
            ? "Block IP"
            : selectedIp?.status === "2" && "Remove IP"
        }
        message={`Are you sure you want to ${
          selectedIp?.status === "2"
            ? "remove"
            : selectedIp?.status === "3" && "block"
        } this IP? This action cannot be undone.`}
        confirmButtonText={
          selectedIp?.status === "3"
            ? "Block"
            : selectedIp?.status === "2" && "Remove"
        }
        onConfirm={handleRemoveIp}
      />

    
      <SuccessModal
        isOpen={isSuccessModalOpen}
        closeModal={closeSuccessModal}
        title={"Approve IP"}
        message={`Are you sure you want to approve this IP?`}
        confirmButtonText={"Approve"}
        onConfirm={handleApproveIp}
      />
    </div>
  );
};

export default PayoutIP;
