import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { auditLogsList } from '../../utilities/axios';
import { auditLogSuccess } from './AuditLogSlice';
import { FiSearch } from 'react-icons/fi';
import { AiOutlineClose } from 'react-icons/ai';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';


const entriesOptions = [
    { label: '10', value: '10' },
    { label: '25', value: '25' },
    { label: '50', value: '50' },
    { label: '100', value: '100' },
];

const AuditLog = () => {

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [currentPage, setCurrentPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const itemsPerPage = 10;
    const [pageCount, setPageCount] = useState(0);
    // const { token, roleId } = useSelector((state) => state.auth);
    const AuditlogList = useSelector((state) => state.auditlog?.auditLogList || []);
    const token = useSelector((state) => state.login?.login?.token);
    const VectorList = useSelector((state) => state.auditlog?.vectorList);
    const [search, setSearch] = useState("");
    const [totalPages, setTotalPages] = useState(0);

    useEffect(() => {
        if (token) {
            fetchAuditLogsList();
        }
    }, [token, search, currentPage, limit]); // Added `currentPage` and `limit` dependencies

    const fetchAuditLogsList = async () => {
        try {
            const response = await auditLogsList(
                {
                    role_id: "1",
                    page: currentPage, 
                    limit: itemsPerPage,
                    search: search || "",
                },
                token,
                navigate
            );
            console.log(response)
            const total = parseInt(response?.data?.Total_Count) || 0;
                console.log(total)

                setTotalPages(Math.ceil(total / itemsPerPage));
            if (response && Array.isArray(response)) {
                dispatch(auditLogSuccess(response));
                console.log(response)
                const totalCount = response.length > 0 ? parseInt(response[0].Total_Count, 10) : 0;
                setPageCount(Math.ceil(totalCount / limit));
            } else {
                dispatch(auditLogSuccess(response?.data));
                // const totalCount = response.length > 0 ? parseInt(response[0].Total_Count, 10) : 0;
                const total = parseInt(response?.data[0]?.Total_Count) || 0;
                console.log(total)

                setTotalPages(Math.ceil(total / itemsPerPage));
                // setPageCount(Math.ceil(totalCount / limit));
                // setPageCount(0);
            }
        } catch (error) {
            // dispatch(auditLogSuccess([]));
            console.error(error);
        }
    };

    const handlePagination = (data) => {
        setCurrentPage(data.selected);
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setCurrentPage(0);
        fetchAuditLogsList();
    };

    const handleClearSearch = () => {
        setSearch("");
        setCurrentPage(0);
    };
  return (
    <div className=' mt-20'>
            <div className='tableHeader__section flex items-center justify-between'>
                <span className='tableHeader__title text-lg font-semibold block'>Audit Logs</span>
                <div>
                    <div className="search__container flex items-center px-4">
                        <input
                            type="text"
                            placeholder="Search MID..."
                            className="border rounded py-1 px-2"
                            value={search}
                            onChange={handleSearchChange}
                        />
                        {search && (
                            <button onClick={handleClearSearch} className="ml-2">
                                <AiOutlineClose size={20} />
                            </button>
                        )}
                        <button onClick={handleSearchSubmit} className="ml-2">
                            <FiSearch />
                        </button>
                    </div>
                </div>
            </div>
            <div className='tableList__container mt-16'>
                
                <table>
                    <thead>
                        <tr>
                            <th>S.no</th>
                            <th>IP Address</th>
                            <th>User</th>
                            <th>Remarks</th>
                            <th>Created At</th>
                        </tr>
                    </thead>
                    <tbody>
                        {AuditlogList?.length > 0 ? (
                            AuditlogList.slice(1).map((item, index) => (
                                <tr key={index}>
                                    <td>{currentPage * limit + index + 1}</td>
                                    <td>{item?.ip_address}</td>
                                    <td>{item?.username}</td>
                                    <td>{item?.description}</td>
                                    <td>{item?.created_at}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan='5' className='text-center py-4'>No Data Found</td>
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

export default AuditLog