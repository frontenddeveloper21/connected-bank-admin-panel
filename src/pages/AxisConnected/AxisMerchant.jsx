import React, { useEffect, useState } from 'react'
import { gettelemetry } from '../../utilities/Api.config'
import { axisMerchantList, generateKey, statusUpdate, updateApi } from '../../utilities/axios'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
// import { merchantListData } from '../../features/AxisConnected'


// antd Library
import { Switch } from 'antd';
import { ToastSuccess } from '../../utilities/toast'
// import SpinLoader from '../../component/loader/spinLoader'

// ReactPaginate library
import ReactPaginate from 'react-paginate'

// React Icon
import { MdKeyboardDoubleArrowLeft } from "react-icons/md";
import { MdKeyboardDoubleArrowRight } from "react-icons/md";
import { axisMerchantListSuccess } from './AxisSlice'
import ButtonLoader from '../../component/loader/ButtonLoader'
import SpinLoader from '../../component/loader/SpinLoader'
import LoaderWrapper from '../../component/loader/LoaderWrapper'
import { AxiosError } from '../../utilities/SessionExpiry'
import { decryptLocal, encryptLocal } from '../../utilities/crypto'
import { FiSearch } from 'react-icons/fi'
import { AiOutlineClose } from 'react-icons/ai'
import { Power, PowerOff } from 'lucide-react'

const MerchantList = () => {

  const navigate = useNavigate()
  const dispatch = useDispatch()

  const token = useSelector((state) => state.login?.login?.token)
  const merchant = useSelector((state) => state?.axis?.axisMerchantList)

  const [keyLoader, setKeyLoader] = useState(null)
  const [loader, setLoader] = useState(false);
  const [statusLoader, setStatusLoader] = useState(null)
  const [bulkStatusLoader, setBulkStatusLoader] = useState(null)
  const [bulkApiStatusLoader, setApiBulkStatusLoader] = useState(null)
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;
  const [mainSelection, setMainSelection] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [bulkStatus, setBulkStatus] = useState(0);
  const [bulkApiStatus, setBulkApiStatus] = useState(0);

  const fetchMerchant = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
      page: currentPage * itemsPerPage,
      size: itemsPerPage,
      Search: String(searchQuery),
    };

    if (mainSelection !== null && mainSelection !== undefined && mainSelection.value !== undefined) {
      params.status = mainSelection.value;
    }

    console.log("params before stringify", params);

    const queryString = new URLSearchParams(
      Object.entries(params).reduce((acc, [key, val]) => {
        acc[key] = String(val);
        return acc;
      }, {})
    ).toString();

    const url = `?${queryString}`;
    console.log("new url", url);

    try {
      setLoader(true);
      const data = { telemetry: telemetryObj };

      const encryptedData = encryptLocal(JSON.stringify(data));
      console.log(encryptedData)
      const bodyData = { data: encryptedData };
      const response = await axisMerchantList(url, token, navigate, bodyData);
      const decryptData = decryptLocal(response?.data?.data);
      const userData = JSON.parse(decryptData);
      console.log("User data:", userData);
      const total = parseInt(userData?.totalCount) || 0;
      setTotalCount(total)
      setTotalPages(Math.ceil(total / itemsPerPage));
      dispatch(axisMerchantListSuccess(userData?.data));
      console.log("dispatch", userData?.data)
    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      setLoader(false);
    }
  };

  const clickGenerateKey = async (id) => {
    const data = {
      mid: id,
      telemetry: await gettelemetry()
    }

    const payload = {
      data: encryptLocal(JSON.stringify(data))
    }

    setKeyLoader(id)

    try {
      const res = await generateKey(payload, token, navigate)
      let decryptData = decryptLocal(res?.data?.data)
      const resultData = JSON.parse(decryptData)
      console.log(resultData);
      if (resultData?.status === "200") {
        ToastSuccess("Key generated successfully...")
      }
    } catch (err) {
      console.log(err);

    } finally {
      setKeyLoader(null)
    }
  }

  const handleStatusUpdate = async (item) => {
    const data = {
      mid: item?.mid,
      status: item?.status === 1 ? 0 : 1,
      telemetry: await gettelemetry()
    }
    console.log(data);

    const payload = {
      data: encryptLocal(JSON.stringify(data))
    }

    setStatusLoader(item?.mid)

    try {
      const res = await statusUpdate(payload, token, navigate)
      let decryptData = decryptLocal(res?.data?.data)
      const resultData = JSON.parse(decryptData)
      console.log(resultData);
      if (resultData?.status === "200") {
        fetchMerchant()
      }
    } catch (err) {
      console.log(err);

    } finally {
      setStatusLoader(null)
    }

  }

  const [updateKeyLoader, setUpdateKeyLoader] = useState(null)

  const updateGenerateKey = async (item) => {
    const data = {
      "Dname": "merchant_pay",
      "Tname": "merchants",
      "Set": {
        "api_status": item?.api_status === 1 ? 0 : 1
      },
      "Where": {
        "mid": item?.mid
      },
      "Limit": "1"
    }
    console.log(data);

    const payload = {
      data: encryptLocal(JSON.stringify(data))
    }

    console.log(payload);

    setUpdateKeyLoader(item?.mid)

    try {
      const res = await updateApi(payload, token, navigate)
      console.log(res);
      if (res?.status === 200) {
        fetchMerchant()
      }
    } catch (err) { } finally {
      setUpdateKeyLoader(null)
    }
  }

  const [updateDevLoader, setUpdateDevLoader] = useState(null)

  const updateDeveloper = async (item) => {
    const data = {
      "Dname": "merchant_pay",
      "Tname": "merchants",
      "Set": {
        "api_status": item?.api_key_status === 1 ? 1 : 0
      },
      "Where": {
        "mid": item?.mid
      },
      "Limit": "1"
    }
    console.log(data);

    const payload = {
      data: encryptLocal(JSON.stringify(data))
    }

    console.log(payload);
    setUpdateDevLoader(item?.mid)
    try {
      const res = await updateApi(payload, token, navigate)
      console.log(res);
      if (res?.status === 200) {
        fetchMerchant()
      }
    } catch (err) { } finally {
      setUpdateDevLoader(null)
    }

  }

  useEffect(() => {
    fetchMerchant()
  }, [currentPage, searchQuery])

  const handleClear = () => {
    setSearchQuery("");
    fetchMerchant({ token, page: currentPage });
  };

  const onSearch = (e) => {
    const onlyNumbersRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    e?.preventDefault();
    let data = {};
    if (onlyNumbersRegex.test(searchQuery)) {
      data = searchQuery;
    }
    else data = undefined;
    console.log(data)
    fetchMerchant({
      token,
      page: currentPage,
      searchQuery,
    });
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

  console.log("merchant", merchant)

  const BulkAPIStatusUpdate = async (status) => {
    const data = {
      "Dname": "merchant_pay",
      "Tname": "merchants",
      "Set": {
        "api_status": String(status) // ✅ 1 or 0
      },
      "Limit": totalCount
    };
    console.log(data)
    const payload = {
      data: encryptLocal(JSON.stringify(data))
    };

    try {
      setApiBulkStatusLoader(status === 1 ? "on" : "off");
      const res = await updateApi(payload, token, navigate);
      if (res?.status === 200) {
        ToastSuccess("Bulk API Status Updated Successfully")
        fetchMerchant();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setApiBulkStatusLoader(null)
    }
  };

  const BulkStatusUpdate = async (status) => {
    const data = {
      "Dname": "merchant_pay",
      "Tname": "merchants",
      "Set": {
        "status": String(status) // ✅ 1 or 0
      },
      "Limit": totalCount
    };
    console.log(data)
    const payload = {
      data: encryptLocal(JSON.stringify(data))
    };

    try {
      setBulkStatusLoader(status === 1 ? "on" : "off");
      const res = await updateApi(payload, token, navigate);
      if (res?.status === 200) {
        ToastSuccess("Bulk Status Updated Successfully")
        fetchMerchant();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBulkStatusLoader(null)
       
    }
  };

  return (
    <div>


      <div className="pb-4">
        <span className="mb-4 block text-sm font-semibold text-gray-800">
          Bulk Management
        </span>

        <div className="flex gap-6">

          {/* Bulk Status Box */}
          <div className="rounded-2xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.06)] backdrop-blur-md">
            <div className="bg-blue-500 rounded-t-2xl px-6 py-4">
              <span className="block text-center font-semibold text-blue-50">
                Bulk Status
              </span>
            </div>
            <div className="p-5 flex gap-4">
              {/* ON */}
              <button
                onClick={() => {
                  setBulkStatus(1);
                  BulkStatusUpdate(1);
                }}
                className={`flex-1 bg-blue-500 cursor-pointer rounded-2xl px-6 py-3 text-sm font-semibold transition-all duration-300
           
          `}
              >
                 <span className='text-white text-sm font-bold'>{bulkStatusLoader === "on" ? <ButtonLoader /> : "ON"}</span>
              </button>

              {/* OFF */}
              <button
                onClick={() => {
                  setBulkStatus(0);
                  BulkStatusUpdate(0);
                }}
                className={`flex-1 cursor-pointer bg-gray-500 rounded-2xl px-6 py-3 text-sm font-semibold transition-all duration-300
           
          `}
              >
                 <span className='text-white text-sm font-bold'>{bulkStatusLoader === "off" ? <ButtonLoader /> : "OFF"}</span>
              </button>
            </div>
          </div>


          <div className="rounded-2xl border border-gray-200 bg-white/70 shadow-[0_8px_30px_rgba(0,0,0,0.06)] backdrop-blur-md">
            <div className="bg-blue-500 rounded-t-2xl px-6 py-4">
              <span className="block text-center font-semibold text-blue-50">
                Bulk API Status
              </span>
            </div>

            <div className="p-5 flex gap-4">
          
              <button
                onClick={() => {
                  setBulkApiStatus(1);
                  BulkAPIStatusUpdate(1);
                }}
                className={`flex-1 bg-blue-500 cursor-pointer rounded-2xl px-6 py-3 text-sm font-semibold transition-all duration-300
           
          `}
              >
                <span className='text-white text-sm font-bold'>{bulkApiStatusLoader === "on" ? <ButtonLoader /> : "ON"}</span>
              </button>

              <button
                onClick={() => {
                  setBulkApiStatus(0);
                  BulkAPIStatusUpdate(0);
                }}
                className={`flex-1 cursor-pointer bg-gray-500 rounded-2xl px-6 py-3 text-sm font-semibold transition-all duration-300
           
          `}
              >
                <span className='text-white text-sm font-bold'> {bulkApiStatusLoader === "off" ? <ButtonLoader /> : "OFF"}</span>
              </button>
            </div>
          </div>

        </div>
      </div>


      <div className='flex items-center justify-between'>
        <span className='text-base font-semibold block'>Merchant List</span>
        <div className="search__container flex items-center px-4">
          <input
            type="text"
            placeholder="Search Name or Email..."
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
      <div className='tableList__container'>
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>MID</th>
              <th>Name</th>
              <th>Mobile Number</th>
              <th>Email</th>
              <th>Wallet Amount</th>
              <th>Status</th>
              <th>API Status</th>
              <th>Generate Key</th>
            </tr>
          </thead>
          <tbody>
            {loader ? (
              <tr className='py-10'>
                <td colSpan="12" className="text-center">
                  <LoaderWrapper isLoading={loader} />
                </td>
              </tr>
            ) : merchant?.length > 0 ? (
              merchant.map((item, index) => (
                <tr key={index}>
                  <td>{currentPage * itemsPerPage + (index + 1)}</td>
                  <td> {item?.mid} </td>
                  <td>{item?.name}</td>
                  <td>{item?.mobile}</td>
                  <td> {item?.email} </td>
                  <td>
                    {item?.wallet_inamount ? (
                      <span
                        className="inline-flex items-center px-2 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md shadow-sm"
                      >
                        ₹ {item.wallet_inamount}
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-500 bg-gray-100 border border-gray-200 rounded-md">
                        -
                      </span>
                    )}
                  </td>
                  <td className='align-middle'>
                    <span className='flex items-center justify-center gap-2'>
                      <Switch
                        checkedChildren="on"
                        unCheckedChildren="off"
                        onChange={() => handleStatusUpdate(item)}
                        checked={item?.status === 1}
                      />
                      {statusLoader === item?.mid && <SpinLoader />}
                    </span>
                  </td>
                  <td className='align-middle'>
                    <span className='flex items-center justify-center gap-2'>
                      <Switch
                        checkedChildren="on"
                        unCheckedChildren="off"
                        onChange={() => updateGenerateKey(item)}
                        checked={item?.api_status === 1}
                      />
                      {updateKeyLoader === item?.mid && <SpinLoader />}
                    </span>
                  </td>
                  <td className='grid place-content-center'>
                    {item?.api_key_status === 0 ? <button className='text-xs bg-[#0A84FF] cursor-pointer grid place-content-center w-[100px] h-8 rounded-lg text-white font-medium tracking-[1px] border-none outline-none' onClick={() => clickGenerateKey(item?.mid)}> {keyLoader === item?.mid ?
                      <ButtonLoader />
                      : <span className='text-white text-xs'>Generate</span>} </button> : <button className='text-xs bg-[rgba(245,126,119,0.16)] cursor-no-drop grid place-content-center w-[100px] h-8 rounded-lg text-[#CC5F5F] font-medium tracking-[1px] border-none outline-none' onClick={() => updateDeveloper(item)}> {updateDevLoader === item?.mid ?
                        <ButtonLoader /> : <span className='text-[#CC5F5F] text-xs '>Degenerate</span>} </button>}
                  </td>
                  
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={12} className='text-center'>No Data Found</td>
              </tr>
            )
            }
          </tbody>
        </table>
      </div>
      <div className='flex text-black justify-center mt-5'>
        <ReactPaginate
          breakLabel="..."
          breakClassName="text-black"
          breakLinkClassName="page_link"
          nextLabel={<MdKeyboardDoubleArrowRight />}
          previousLabel={<MdKeyboardDoubleArrowLeft />}
          pageRangeDisplayed={2}
          marginPagesDisplayed={2}
          pageCount={totalPages}
          onPageChange={(selected) => setCurrentPage(selected.selected)}
          nextClassName="MdKeyboardDoubleArrowLeft__contest"
          previousClassName="MdKeyboardDoubleArrowLeft__contest"
          containerClassName="flex items-center gap-x-3"
          activeClassName="numPage__active"
          pageLinkClassName="pagination__link"
          forcePage={currentPage}
        />
      </div>
    </div>
  )
}

export default MerchantList