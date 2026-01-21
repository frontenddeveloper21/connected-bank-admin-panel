import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import { fetchUTIupdate, updateUTIupdate } from '../../utilities/axios';
import { AiOutlineClose } from 'react-icons/ai';
import { FiSearch } from 'react-icons/fi';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { CheckCircle, Ban, Clock, RotateCcw } from "lucide-react";
import { ToastSuccess } from '../../utilities/toast';


const Wallet = () => {

  const navigate = useNavigate();
  const token = useSelector((state) => state.login?.login?.token);

  const [searchQuery, setSearchQuery] = useState("");
  const [loader, setLoader] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10;
  const [ipData, setIpData] = useState([]);
  const [rejectId, setRejectId] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [confirmType, setConfirmType] = useState("");

  const confirmAction = async () => {
    if (!selectedItem) return;

    if (confirmType === "block") await handleBlock(selectedItem);
    if (confirmType === "active") await handleActivate(selectedItem);
    if (confirmType === "unblock") await handleUnblock(selectedItem);

    closeConfirm();
  };

  const popupConfig = {
    block: {
      title: "Block IP Address",
      desc: "Are you sure you want to block this IP?",
      icon: <Ban className="text-red-600" size={26} />,
      bg: "bg-red-100",
      btn: "bg-red-600 hover:bg-red-700",
    },
    active: {
      title: "Activate IP Address",
      desc: "Are you sure you want to activate this IP?",
      icon: <CheckCircle className="text-green-600" size={26} />,
      bg: "bg-green-100",
      btn: "bg-green-600 hover:bg-green-700",
    },
    unblock: {
      title: "Unblock IP Address",
      desc: "Are you sure you want to unblock this IP?",
      icon: <RotateCcw className="text-blue-600" size={26} />,
      bg: "bg-blue-100",
      btn: "bg-blue-600 hover:bg-blue-700",
    },
  };



  const fetchIpWhitelist = async () => {
    const onlyNumberRegex = /^\d+$/;
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;

    let whereConditions = [];

    if (onlyNumberRegex.test(searchQuery)) {
      // 🔹 Only number → MID
      whereConditions = [
        {
          column: "ip_whitelist.mid",
          operator: "like",
          value: searchQuery
        }
      ];
    }
    else if (ipRegex.test(searchQuery)) {
      // 🔹 IP address
      whereConditions = [
        {
          column: "ip_whitelist.ip",
          operator: "like",
          value: searchQuery
        }
      ];
    }
    else if (searchQuery?.trim()) {
      // 🔹 Business name / text
      whereConditions = [
        {
          column: "users.business_name",
          operator: "like",
          value: searchQuery
        }
      ];
    }
    const requestData = {
      "Dname": "merchant_pay",
      "Tname": "ip_whitelist",
      "Cname": [
        "ip_whitelist.id", "ip_whitelist.mid", "users.business_name", "ip_whitelist.ip", "ip_whitelist.status", "ip_whitelist.created_at"
      ],
      "Jtype": "inner join",
      "Jcondition": {
        "merchant_pay.merchants": "merchants.mid=ip_whitelist.mid",
        "merchant_pay.users": "merchants.mid=users.id"
      },
      "Order": {
        "ip_whitelist.id": "desc"
      },

      Where: whereConditions,
      "Search": "",
      "Limit": itemsPerPage,
      "Offset": currentPage * itemsPerPage
    };

    console.log(requestData)

    const payload = { data: encryptLocal(JSON.stringify(requestData)) };
    console.log(payload)

    try {
      setLoader(true);
      const res = await fetchUTIupdate(payload, token, navigate);
      console.log("ip res", res)
      const result = JSON.parse(decryptLocal(res?.data?.data));
      console.log("ip res", result)

      const totalCount = parseInt(result[0]?.TotalCount || 0);
      setTotalPages(Math.ceil(totalCount / itemsPerPage));

      setIpData(result);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchIpWhitelist();
  }, [currentPage, searchQuery]);

  const handleClear = () => {
    setSearchQuery("");
    fetchIpWhitelist();
    setCurrentPage(0)
  };

  const onSearch = (e) => {
    const onlyNumbersRegex = /^\d+$/;
    e?.preventDefault();
    let data = {};
    if (onlyNumbersRegex.test(searchQuery)) {
      data = searchQuery;
    }
    else data = undefined;
    console.log(data)
    fetchIpWhitelist();
  }

  const handleSearch = (e) => {
    e?.preventDefault();
    const { value } = e?.target;
    if (!value) {
      setSearchQuery("");
      setCurrentPage(0)
    } else {
      setSearchQuery(value);
      setCurrentPage(0)
    }
  };

  const onPressEnter = (e) => {
    const { code } = e;
    if (code === "Enter") onSearch();
  };

  const statusConfig = {
    0: {
      label: "Pending",
      className: "bg-yellow-100 text-yellow-700",
    },
    1: {
      label: "Active",
      className: "bg-green-100 text-green-700",
    },
    2: {
      label: "Rejected",
      className: "bg-red-100 text-red-700",
    },
    3: {
      label: "Blocked",
      className: "bg-gray-200 text-gray-700",
    },
  };

  const openBlockConfirm = (item) => {
    setSelectedItem(item);
    setShowConfirm(true);
  };

  // const closeConfirm = () => {

  //   setTimeout(() => setSelectedItem(null), 200)
  //   setShowConfirm(false);

  // };

  const closeConfirm = () => {
    setShowConfirm(false);
    setTimeout(() => {
      setSelectedItem(null);
      setConfirmType("");
    }, 200);
  };

  const openConfirm = (item, type) => {
    setSelectedItem(item);
    setConfirmType(type); // block | active | unblock
    setShowConfirm(true);
  };




  function getFormattedDateTime() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  const formattedDate = getFormattedDateTime();
  const handleBlock = async (item) => {
    // e.preventDefault()

    const requestData = {
      "Dname": "merchant_pay",
      "Tname": "ip_whitelist",
      "Set": { "ip_whitelist.status": "3", "updated_at": formattedDate },
      "Where": { "id": item?.id },
      "Limit": "1"
    };
    console.log(requestData)

    const payload = { data: encryptLocal(JSON.stringify(requestData)) };

    // setRejLoader(rejectId);

    const res = await updateUTIupdate(payload, token, navigate);

    if (res?.status === 200) {
      fetchIpWhitelist();
      ToastSuccess("Blocked Successfully");
      closeConfirm();
    }

    // setRejLoader(null);
  };

  const handleActivate = async (item) => {
    const requestData = {
      Dname: "merchant_pay",
      Tname: "ip_whitelist",
      Set: { "ip_whitelist.status": "1", updated_at: formattedDate },
      Where: { id: item?.id },
      Limit: "1",
    };

    const payload = { data: encryptLocal(JSON.stringify(requestData)) };
    const res = await updateUTIupdate(payload, token, navigate);

    if (res?.status === 200) {
      fetchIpWhitelist();
      ToastSuccess("Activated Successfully");
      closeConfirm();
    }
  };


  const handleUnblock = async (item) => {
    const requestData = {
      Dname: "merchant_pay",
      Tname: "ip_whitelist",
      Set: { "ip_whitelist.status": "0", updated_at: formattedDate },
      Where: { id: item?.id },
      Limit: "1",
    };

    const payload = { data: encryptLocal(JSON.stringify(requestData)) };
    const res = await updateUTIupdate(payload, token, navigate);

    if (res?.status === 200) {
      fetchIpWhitelist();
      ToastSuccess("Unblocked Successfully");
      closeConfirm();
    }
  };



  const confirmBlock = async () => {
    if (!selectedItem) return;

    await handleBlock(selectedItem);
    closeConfirm();
  };

  return (
    <div>
      <div className='flex justify-between items-center'>
        <div className='font-semibold'>IP Whitelist</div>
        <div className="search__container flex items-center px-4">
          <input
            type="text"
            placeholder="Search Here..."
            className="border rounded py-1 px-2"
            value={searchQuery}
            onChange={handleSearch}
            onKeyUp={onPressEnter}
          />
          {searchQuery && (
            <button
              onClick={handleClear}
              className="text-blue-600 font-bold cursor-pointer hover:text-blue-600 focus:outline-none"
            >
              <AiOutlineClose className='font-extrabold' size={14} />
            </button>
          )}
          <button
            className="ml-2 cursor-pointer text-blue-600 font-bold"
            onClick={onSearch}
          >
            <FiSearch />
          </button>
        </div>
      </div>
      <div className="tableList__container">
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Date</th>
              <th>MID</th>
              <th>Business Name</th>
              <th>IP</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loader ? (
              <tr><td colSpan="5" className="text-center"><LoaderWrapper isLoading={loader} /></td></tr>
            ) : ipData?.length > 1 ? (
              ipData.slice(1).map((item, index) => (
                <tr key={index}>
                  <td>{currentPage * itemsPerPage + (index + 1)}</td>

                  <td>{item?.created_at || "-"}</td>
                  <td>{item?.mid || "-"}</td>
                  <td>{item?.business_name || "-"}</td>
                  <td>{item?.ip || "-"}</td>
                  <td>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-xs font-medium inline-block ${statusConfig[item?.status]?.className || "bg-gray-100 text-gray-500"
                        }`}
                    >
                      {statusConfig[item?.status]?.label || "-"}
                    </span>
                  </td>

                  <td className='flex justify-center gap-2'>


                    {item?.status === "1" && <button onClick={() => openConfirm(item, "block")} className="flex items-center gap-2 px-2 py-1 rounded-lg bg-red-700 border cursor-pointer border-red-200 hover:bg-red-800">
                      <span className='text-red-50 font-medium flex items-center gap-1 text-xs'><Ban size={16} />Block</span>
                    </button>}

                    {item?.status === "0" && <button onClick={() => openConfirm(item, "active")} className="flex items-center gap-2 px-2 py-1 rounded-lg bg-green-700 cursor-pointer  border border-green-200 hover:bg-green-800">
                      <span className='text-green-50 flex text-xs items-center font-semibold gap-1'><CheckCircle size={16} />Active</span>
                    </button>}

                    {item?.status === "0" && <button onClick={() => openConfirm(item, "block")} className="flex items-center gap-2 px-2 py-1 rounded-lg bg-red-700 border cursor-pointer border-red-200 hover:bg-red-800">
                      <span className='text-red-50 font-medium flex items-center gap-1 text-xs'><Ban size={16} />Block</span>
                    </button>}

                    {item?.status === "3" && <button onClick={() => openConfirm(item, "unblock")} className="flex items-center cursor-pointer gap-2 px-2 py-1  rounded-lg bg-blue-700 border border-blue-200 hover:bg-blue-800">
                      <span className='text-blue-50 font-medium flex items-center gap-1 text-xs'><RotateCcw size={16} />Unblock </span>
                    </button>}

                    {/* <button className="flex items-center gap-2 px-2 py-1  rounded-lg bg-yellow-50  border border-yellow-200 cursor-pointer">
                      <span className='text-yellow-700 font-medium flex items-center gap-1 text-xs'><Clock size={16} />Pending </span>
                    </button> */}



                  </td>

                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className='text-center'>No Data Found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className='flex justify-center mt-5'>
        <ReactPaginate
          breakLabel="..."
          nextLabel={<MdKeyboardDoubleArrowRight />}
          previousLabel={<MdKeyboardDoubleArrowLeft />}
          pageRangeDisplayed={2}
          marginPagesDisplayed={2}
          pageCount={totalPages}
          forcePage={currentPage}
          onPageChange={(selected) => setCurrentPage(selected.selected)}
          containerClassName="flex items-center gap-x-3"
          activeClassName="numPage__active"
          pageLinkClassName="pagination__link"
          previousClassName="MdKeyboardDoubleArrowLeft__contest"
          nextClassName="MdKeyboardDoubleArrowLeft__contest"
        />
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-100 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeConfirm} />

          <div className="relative w-[380px] bg-white rounded-2xl shadow-2xl p-6 animate-[popup_0.25s_ease-out]">
            <div className="flex justify-center mb-4">
              <div className={`w-14 h-14 flex items-center justify-center rounded-full ${popupConfig[confirmType]?.bg}`}>
                {popupConfig[confirmType]?.icon}
              </div>
            </div>

            <h2 className="text-center text-lg font-semibold">
              {popupConfig[confirmType]?.title}
            </h2>

            <p className="text-center text-sm text-gray-600 mt-2">
              {popupConfig[confirmType]?.desc}
              <br />This action can be reversed later.
            </p>

            <div className="flex gap-3 mt-6">
              <button onClick={closeConfirm} className="flex-1 py-2 rounded-xl border hover:bg-gray-100 active:scale-95">
                <span className="text-sm text-gray-600 font-medium">Cancel</span>
              </button>

              <button
                onClick={confirmAction}
                className={`flex-1 py-2 rounded-xl text-white font-semibold active:scale-95 transition ${popupConfig[confirmType]?.btn}`}
              >
               <span className='text-white font-semibold'> Confirm</span>
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  )
}

export default Wallet