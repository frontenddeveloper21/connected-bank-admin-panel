import React, { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import AddIpModal from "./Modal/AddIpModal";
import { useNavigate } from "react-router-dom";
import { fetchBlackListIp, removeBlackListIp } from "../../utilities/axios";
import { blackListIpSuccess } from "./IpSecuritySlice";
import { ToastSuccess } from "../../utilities/toast";
import { AiOutlineClose } from "react-icons/ai";

const BlockListIP = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((state) => state.login?.login?.token);
  const blackListIpListing = useSelector((state) =>
    state.ipSecurity.blackListIpListing
      ? state.ipSecurity.blackListIpListing?.slice(1)
      : []
  );
  const [loader, setLoader] = useState(false);
  const [pagination, setPagination] = useState({
    page: 0,
    totalCount: 0,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (token) fetchIpBlackListListing({ token });
  }, [token]);

  const fetchIpBlackListListing = async ({ token, search }) => {
    try {
      setLoader(true);
      const response = await fetchBlackListIp(
        {
          page: pagination.page,
          search,
        },
        token,
        navigate
      );
      if (response && Array.isArray(response)) {
        dispatch(blackListIpSuccess(response));
        setPagination((prevState) => ({
          ...prevState,
          totalCount: response[0]?.Total_Count || 0,
        }));
      } else {
        dispatch(blackListIpSuccess([]));
      }
    } catch (error) {
      dispatch(blackListIpSuccess([]));
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  const addBlackListIpAddress = async ({ token, ip }) => {
    try {
      setLoader(true);
      const response = await addBlackListIp(
        {
          ip,
        },
        token,
        navigate
      );
      if (response && Array.isArray(response)) {
        const message = response?.length > 1 && response[1]?.description;
        ToastSuccess(message);
        fetchIpBlackListListing({ token });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  const removeBlackListIpAddress = async ({ token, ip }) => {
    try {
      setLoader(true);
      const response = await removeBlackListIp(
        {
          ip,
          status: "5",
        },
        token,
        navigate
      );
      if (response && Array.isArray(response)) {
        const message = response?.length > 1 && response[1]?.description;
        ToastSuccess(message);
        fetchIpBlackListListing({ token });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  const handleAddIp = (ipAddress, description) => {
    addBlackListIpAddress({ token, ip: ipAddress, description });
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
    const numbersWithDot = /^[0-9.]+$/;
    e?.preventDefault();
    let data = {};
    if (onlyNumbersRegex.test(search)) {
      data.mid = search;
    } else if (numbersWithDot.test(search)) {
      data.ip = search;
    } else data = undefined;
    fetchIpBlackListListing({
      token,
      page: pagination.page,
      search: data,
    });
  };

  const onPressEnter = (e) => {
    const { code } = e;
    if (code === "Enter") onSearch();
  };

  const handleClear = () => {
    setSearch("");
    fetchIpBlackListListing({ token, page: pagination.page, });
  };

  return (
    <div>
      <button
        className="block mb-2 bg-blue-500 text-white py-1.5 px-4 rounded-md add_permission_btn"
        onClick={() => setIsModalOpen(true)}
      >
        Add IP
      </button>
      <div className="tables__viewContainer">
        <div className="tableHeader__section flex items-center justify-between ">
          <span className="tableHeader__title block">Blacklist IPs</span>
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
                style={{ color: "#000" }}
                className="ml-2"
                onClick={onSearch}
              >
                <FiSearch />
              </button>
            </div>
          </div>
        </div>

        <div className="tableList__container mt-5">
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Created At</th>
                <th>IP</th>
                <th>Status</th>
                <th>Added By</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(blackListIpListing) &&
              blackListIpListing?.length > 0 ? (
                blackListIpListing?.map((item, index) => (
                  <tr key={item?.id}>
                    <td>{index + 1}</td>
                    <td>{item?.created_at}</td>
                    <td>{item?.IP}</td>
                    <td>
                      {(item?.status === "4" || item?.status === "5") && (
                        <span className="inline-block py-1 px-2 text-white bg-red-500 rounded">
                          {item?.status === "4"
                            ? "Blacklisted"
                            : item?.status === "5" && "Removed Blacklisted"}
                        </span>
                      )}
                    </td>
                    <td>{item?.added_by}</td>
                    <td>
                      {item?.status === "4" && (
                        <button
                          className="bg-rose-500 px-3 py-1 rounded text-white"
                          onClick={() =>
                            removeBlackListIpAddress({
                              token,
                              ip: item?.IP,
                            })
                          }
                        >
                          Remove
                        </button>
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
        </div>
        {blackListIpListing?.length > 0 && (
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
      <AddIpModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddIp={handleAddIp}
      />
    </div>
  );
};

export default BlockListIP;
