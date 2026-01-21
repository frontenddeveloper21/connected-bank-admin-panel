import React, { useEffect, useState } from 'react'
import "../../style/style.css"
import "../../style/popup.css"
import "../../style/account.css"
import "../../style/sales.css"

import { Link, useNavigate } from 'react-router-dom'

// React icon
import { IoArrowBack } from "react-icons/io5";
import { fetchDashboardLeads, LeadsDetails } from '../../utilities/axios'
import { useDispatch, useSelector } from 'react-redux'
import { decrypt } from '../../utilities/CryptoTwo'
import { ToastError } from '../../utilities/toast'
import { ThisMonthListData } from './SalesSlice'
import { AxiosError } from '../../utilities/SessionExpiry'
import ReactPaginate from 'react-paginate'
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md'
import { FiSearch } from 'react-icons/fi'

const ThisMonthList = () => {
     const navigate = useNavigate();
     const dispatch = useDispatch();
      const token = useSelector((state) => state.login?.login?.token);
      // const userId = useSelector((state) => state.login?.login?.user_id);
      const monthList = useSelector((state) => state.sales?.ThisMonthList);
      const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
      const [currentPage, setCurrentPage] = useState(0);
      const [totalPages, setTotalPages] = useState(0);
      const itemsPerPage = 10;
      const [searchQuery, setSearchQuery] = useState("");
//  useEffect(() => {
//   const now = new Date();

//   // ✅ First and last day of current month
//   const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
//   const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

//   const formatDate = (date) => {
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const day = String(date.getDate()).padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   };

//   const startDate = formatDate(currentMonthStart); // e.g., 2025-05-01
//   const endDate = formatDate(currentMonthEnd);     // e.g., 2025-05-31
//   const year = String(currentMonthStart.getFullYear());
//   const month = String(currentMonthStart.getMonth() + 1).padStart(2, "0");

//   const queryParams = {
//     page: 1,
//     size: 50,
//     userid: userId, 
//     year,
//     month,
//   };
//  console.log(queryParams)
//   const queryString = new URLSearchParams(queryParams).toString();
//   const url = `?${queryString}`;

//   LeadsDetails(url, token, navigate)
//     .then((response) => {

//       const decrypted = decrypt(response?.data?.data);
//       const result = JSON.parse(decrypted);
//       dispatch(ThisMonthListData(result));
//       console.log("Current Month Leads:", result);
//     })
//     .catch((err) => {
//       ToastError("Something went wrong");
//       console.error(err);
//     });
// }, []);

 const fetchManagerLeadList = async () => {

  const now = new Date();

  // ✅ First and last day of current month
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const startDate = formatDate(currentMonthStart); // e.g., 2025-05-01
  const endDate = formatDate(currentMonthEnd);     // e.g., 2025-05-31
  const year = String(currentMonthStart.getFullYear());
  const month = String(currentMonthStart.getMonth() + 1).padStart(2, "0");
        const params = {
          page: currentPage , // 👈 convert 0-based to 1-based for backend
          size: itemsPerPage,
          search: String(searchQuery) || "",
          year : String(year),
          month : String(month),
        };
        console.log(params)
  const queryString = new URLSearchParams(params).toString();
  const url = `?${queryString}`;
  console.log("new url",url)
      try {
        const response = await fetchDashboardLeads(url, token, navigate);
        console.log("new res",response)
        let decryptData = decrypt(response?.data?.data);
        console.log(decryptData)
        const userData = JSON.parse(decryptData);
        console.log(userData)
        const total = parseInt(response?.data?.totalElements ) || 0;
        console.log("total",total)
        setTotalPages(Math.ceil(total / itemsPerPage));
        console.log(userData)
        dispatch(ThisMonthListData(userData));
      } catch (error) {
        AxiosError(navigate, error);
      }
    };

    useEffect(() => {
      if (token) {
        fetchManagerLeadList();
      }
    }, [token, searchQuery, currentPage]);

  return (
    <div>
        <div className='mb-10 flex items-center justify-between gap-x-5'>
            <div className='flex items-center gap-x-5'>
              <Link to="/sales/manager"><span> <IoArrowBack className='back__icon' /></span></Link>
            <span className='block page__name'>This Month List</span>
            </div>
            <div className="search__container flex items-center px-4">
                                <input 
                                  value={searchQuery} 
                                  onChange={(e) => setSearchQuery(e.target.value)} 
                                  type="search" 
                                  placeholder="Search here..."
                                />
                                {/* {searchQuery && (
                                       <button
                                          onClick={() => {}}
                                          className="text-white hover:text-gray-300 focus:outline-none"
                                       >
                                            <AiOutlineClose color="black" size={20} />
                                       </button>
                                )} */}
                                <button onClick={fetchManagerLeadList} style={{ color: "#0A84FF" }}>
                                  <FiSearch />
                                </button>
                              </div>
        </div>
        <div className='tableList__container'>
            <table>
                <thead>
                    <tr>
                        <th>S.No</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>State</th>
                        <th>Product</th>
                        <th>Product</th>
                    </tr>
                </thead>
                <tbody>
                {monthList?.length > 0 ? monthList.map((item, index) => (
                    <tr key={item?.id}>
                        <td>{index + 1}</td>
                        <td>{item?.name}</td>
                        <td>{item?.email}</td>
                        <td>{item?.state || "-"}</td>
                        <td>{item?.product || "-"}</td>
                    </tr>)) : (
              <tr>
                <td colSpan="10" className='text-center py-4 text-white'>No Data</td>
              </tr>
            )}
                </tbody>
            </table>
        </div>

        <div className='flex justify-center mt-5'>
                     <ReactPaginate
                        breakLabel="..."
                        breakClassName="text-white"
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
                    />
                  </div>
    </div>
  )
}

export default ThisMonthList