import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { decryptLocal, encryptLocal } from '../../utilities/crypto'
import { axisMerchantList } from '../../utilities/axios'
import { axisMerchantListSuccess } from '../AxisConnected/AxisSlice'
import { AxiosError } from '../../utilities/SessionExpiry'
import { gettelemetry } from '../../utilities/Api.config'
import { FiSearch } from 'react-icons/fi'
import { AiOutlineClose } from 'react-icons/ai'
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md'
import ReactPaginate from 'react-paginate'
import LoaderWrapper from '../../component/loader/LoaderWrapper'

const AcoountMerchantList = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const token = useSelector((state) => state.login?.login?.token)
  const merchant = useSelector((state) => state?.axis?.axisMerchantList)

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;
  const [loader, setLoader] = useState(false);

  const fetchMerchant = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
      page: currentPage * itemsPerPage,
      size: itemsPerPage,
      Search: String(searchQuery),
    };

    // if (mainSelection !== null && mainSelection !== undefined && mainSelection.value !== undefined) {
    //   params.status = mainSelection.value;
    // }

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

  useEffect(() => {
    fetchMerchant()
  }, [currentPage, searchQuery])

  const handleClear = () => {
    setSearchQuery("");
    fetchMerchant({ token, page: currentPage });
  };


  const onSearch = (e) => {
    e.preventDefault();

    const value = searchQuery.trim();

    // empty check
    if (!value) {
      fetchMerchant({
        token,
        page: currentPage,
        searchQuery: "",
      });
      return;
    }

    // email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // mobile number regex (10 digits)
    const mobileRegex = /^[0-9]{10}$/;

    let searchValue = value;

    // email / mobile / alphanumeric allow
    if (emailRegex.test(value)) {
      searchValue = value;
    } else if (mobileRegex.test(value)) {
      searchValue = value;
    } else {
      // Pi488ny, REF123, abc_001 etc
      searchValue = value;
    }

    fetchMerchant({
      token,
      page: currentPage,
      searchQuery: searchValue,
    });
  };

  return (
    <div>
      <div className='flex gap-1 items-center justify-between'>
        <span className='text-base text-nowrap font-semibold block'>Merchant List</span>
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

      <div className='tableList__container'>
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Merchant ID</th>
              <th>Name</th>
              <th>Mobile Number</th>
              <th>Email</th>
              <th>Wallet Amount</th>
              <th>Status</th>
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
                  <td> {item?.partnerUserId || "-"} </td>
                  <td>{item?.name || "-"}</td>
                  <td>{item?.mobile || "-"}</td>
                  <td> {item?.email || "-"} </td>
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
                  <td>
                    <span
                      className={`px-1 py-0.5 rounded-md text-xs font-semibold
        ${item?.status === 1
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                        }`}
                    >
                      {item?.status === 1 ? "Active" : "Inactive"}
                    </span>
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

export default AcoountMerchantList