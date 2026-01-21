import { Dot } from 'lucide-react';
import React, { useState } from 'react'
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import ReactPaginate from 'react-paginate';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { FiSearch } from 'react-icons/fi';
import { AiOutlineClose } from 'react-icons/ai';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const CanaraBeneficiary = () => {
  const [loader, setLoader] = useState(false);
     const [searchQuery, setSearchQuery] = useState("");
     const [currentPage, setCurrentPage] = useState(0);
     const [totalPages, setTotalPages] = useState(0);
 
     const token = useSelector((state) => state.login?.login?.token);
 
     const axisBeneListt = useSelector(state => state.axis.axisBeneList);
 
     const itemsPerPage = 10;
     const [mainSelection, setMainSelection] = useState(null);
     const navigate = useNavigate();
     const dispatch = useDispatch();
 
     const beneficiaries = [
         {
             id: 1,
             name: "Ramesh Kumar",
             accountNumber: "123456789012",
             ifsc: "HDFC0001234",
             bank: "HDFC Bank",
             branch: "MG Road, Chennai",
             accountType: "Savings",
             mobile: "9876543210",
             email: "ramesh.kumar@example.com",
             status: "1",
             bene_id: "BENE0017"
         },
         {
             id: 2,
             name: "Priya Sharma",
             accountNumber: "654321098765",
             ifsc: "ICIC0005678",
             bank: "ICICI Bank",
             branch: "Andheri, Mumbai",
             accountType: "Current",
             mobile: "9123456789",
             email: "priya.sharma@example.com",
             status: "1",
             bene_id: "BENE0018"
         },
         {
             id: 3,
             name: "Suresh Reddy",
             accountNumber: "876543210987",
             ifsc: "SBIN0012345",
             bank: "State Bank of India",
             branch: "Banjara Hills, Hyderabad",
             accountType: "Savings",
             mobile: "9988776655",
             email: "suresh.reddy@example.com",
             status: "0",
             bene_id: "BENE0019"
         },
         {
             id: 4,
             name: "Aarti Mehta",
             accountNumber: "234567890123",
             ifsc: "KKBK0009876",
             bank: "Kotak Mahindra Bank",
             branch: "Koregaon Park, Pune",
             accountType: "Savings",
             mobile: "9012345678",
             email: "aarti.mehta@example.com",
             status: "1",
             bene_id: "BENE0020"
         },
         {
             id: 5,
             name: "Vivek Patel",
             accountNumber: "345678901234",
             ifsc: "PUNB0123456",
             bank: "Punjab National Bank",
             branch: "Navrangpura, Ahmedabad",
             accountType: "Current",
             mobile: "9776655443",
             email: "vivek.patel@example.com",
             status: "2",
             bene_id: "BENE0021"
         },
     ];
 
     const statusColor = (status) => {
         switch (status) {
             case "Active":
                 return "bg-green-100 text-green-700";
             case "Inactive":
                 return "bg-red-100 text-red-700";
             case "Pending":
                 return "bg-yellow-100 text-yellow-700";
             default:
                 return "bg-gray-100 text-gray-700";
         }
     };
 
 
     const handleClear = () => {
         setSearchQuery("");
         fetchBeneList({ token, page: currentPage, searchQuery });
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
         fetchBeneList({
             token,
             page: currentPage,
             searchQuery,
         });
         setCurrentPage(0)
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
     
     return (
         <div>
             {/* <div className='flex'>
             <button className='add__btn px-4 py-2 ml-auto cursor-pointer' onClick={ handlePopup }>Add Lead</button>
         </div> */}
 
             <div className='flex justify-between items-center'>
                 <div className='flex items-center justify-between px-1'>
                     <span className='tableHeader__title text-black block'>Beneficiary</span>
                 </div>
 
                 <div className="search__container flex items-center px-4">
                     <input
                         type="text"
                         placeholder="Search Beneficiary ID..."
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
                             <th>Bene ID</th>
                             <th>Date</th>
                             <th>Beneficiary Name</th>
                             <th>Account Number</th>
                             <th>IFSC Code</th>
                             <th>Bank Name</th>
                             <th>Branch</th>
                             <th>City</th>
                             <th>Mobile</th>
                             <th>Email</th>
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
                         ) : beneficiaries?.length > 0 ? (
                             beneficiaries.map((item, index) => (
                                 <tr key={item?.id}>
                                     <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                     <td>{item?.bene_id} {item?.beneficiary_code}</td>
                                     <td>{dayjs(item?.created_at || "-").format("DD-MM-YYYY" || "-")}</td>
                                     <td>{item?.name} </td>
                                     <td>{item?.accountNumber}</td>
                                     <td>{item?.ifsc}</td>
                                     <td>{item?.bank} {item?.bankname}</td>
                                     <td>{item?.branch || "-"}</td>
                                     <td>{item?.city}</td>
                                     <td>{item?.mobile}</td>
                                     <td>{item?.email || "-"}</td>
                                     <td className="flex justify-center">
                                         {item?.status === "1" ? (
                                             <div className="text-sm font-semibold text-green-600 py-1 px-3 flex justify-center items-center rounded-md">
                                                 <Dot />
                                                 <span>Active</span>
                                             </div>
                                         ) : (
                                             <span className="text-sm font-semibold text-red-600 py-1 px-3 flex items-center rounded-md">
                                                 <Dot />
                                                 <span>Inactive</span>
                                             </span>
                                         )}
                                     </td>
 
                                 </tr>
                             ))
                         ) : (
                             <tr>
                                 <td colSpan="12" className="text-center py-4">
                                     No Data Found
                                 </td>
                             </tr>
                         )}
                     </tbody>
 
                 </table>
             </div>
 
             <div className='flex justify-center mt-5'>
                 <ReactPaginate
                     breakLabel="..."
                     breakClassName="text-black"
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

export default CanaraBeneficiary