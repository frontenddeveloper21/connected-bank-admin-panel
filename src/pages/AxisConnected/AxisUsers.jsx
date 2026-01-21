import React, { useEffect, useState } from 'react';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import { fetchUTIupdate } from '../../utilities/axios';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { axisUsersListSuccess } from './AxisSlice';
import ReactPaginate from 'react-paginate';
import { MdEmail, MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight, MdVerified } from 'react-icons/md';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { FiSearch } from 'react-icons/fi';
import { AiOutlineClose } from 'react-icons/ai';
import { GiPartyPopper } from "react-icons/gi";
import { RiLockPasswordFill } from "react-icons/ri";
import { FaCheckCircle, FaMobileAlt } from "react-icons/fa";


const AxisUsers = () => {

    const [loader, setLoader] = useState(false);
    const token = useSelector((state) => state.login?.login?.token);
    const merchant = useSelector((state) => state?.axis?.axisUsersList)
    const navigate = useNavigate();
    const dispatch = useDispatch()
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const itemsPerPage = 10;
    const [searchQuery, setSearchQuery] = useState("");


    const fetchAxisUsers = async () => {
        const data = {
            "Dname": "merchant_pay",
            "Tname": "users",
            "Cname": ["users.id", "name", "email", "refered_by", "ac_manager", "mobile", "users.merchant_id", "users.created_at", "screen_no"],
            "Jtype": "inner join",
            "Jcondition": {
                "merchant_pay.kycs": "users.id=kycs.user_id"
            },
            "Where": [
                {
                    "column": "kycs.activate_status",
                    "operator": "=",
                    "value": "0"
                },
                {
                    "column": "email",
                    "operator": "like",
                    "value": searchQuery
                }
            ],
            "Order": {
                "users.id": "desc"
            },
            //   "Search": searchQuery,
            "Limit": itemsPerPage,
            "Offset": (currentPage * itemsPerPage)
        };
        console.log(data)
        const payload = {
            data: encryptLocal(JSON.stringify(data))
        };

        console.log(payload)

        try {
            setLoader(true);
            const res = await fetchUTIupdate(payload, token, navigate);
            console.log(res)
            let decryptValue = decryptLocal(res?.data?.data);
            const resultData = JSON.parse(decryptValue);
            const total = parseInt(resultData[0]?.TotalCount) || 0;
            setTotalPages(Math.ceil(total / itemsPerPage));
            console.log("fetch", resultData);
            dispatch(axisUsersListSuccess(resultData));
        } catch (err) {
            console.log(err);
        } finally {
            setLoader(false);
        }
    };

    useEffect(() => {
        fetchAxisUsers();
    }, [currentPage, searchQuery]);

    const handleClear = () => {
        setSearchQuery("");
        fetchAxisUsers();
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
        fetchAxisUsers();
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
            <div className='flex items-center justify-between'>
                <span className='text-base font-semibold block'>Axis Users List</span>
                <div className="search__container flex items-center px-4">
                    <input
                        type="text"
                        placeholder="Search Email..."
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
                            <th>Referred By</th>
                            <th>Ac Manager</th>
                            <th>Screen Status</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loader ? (
                            <tr className='py-10'>
                                <td colSpan="12" className="text-center">
                                    <LoaderWrapper isLoading={loader} />
                                </td>
                            </tr>
                        ) : merchant?.length > 1 ? (
                            merchant.slice(1).map((item, index) => (
                                <tr key={index}>
                                    <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                    <td> {item?.merchant_id || "-"}  </td>
                                    <td>{item?.name || "-"}</td>
                                    <td>{item?.mobile || "-"}</td>
                                    <td> {item?.email || "-"} </td>
                                    <td> {item?.refered_by || "-"} </td>
                                    <td> {item?.ac_manager || "-"} </td>
                                    <td>
                                        <div
                                            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium
                                                          ${item.screen_no === "1" ? "bg-blue-100 text-blue-600" :
                                                    item.screen_no === "2" ? "bg-yellow-100 text-yellow-700" :
                                                        item.screen_no === "3" ? "bg-green-100 text-green-700" :
                                                            item.screen_no === "4" ? "bg-purple-100 text-purple-700" :
                                                                item.screen_no === "5" ? "bg-green-100 text-green-700" :
                                                                    item.screen_no === "6" ? "bg-green-100 text-green-700" :
                                                                        item.screen_no === "7" ? "bg-blue-100 text-blue-600" :
                                                                            item.screen_no === "8" ? "bg-orange-100 text-orange-700" :
                                                                                item.screen_no === "9" ? "bg-green-100 text-green-700" :
                                                                                    item.screen_no === "22" ? "bg-emerald-100 text-emerald-700" :
                                                                                        "bg-gray-100 text-gray-600"
                                                }
    `}
                                        >
                                            {/* ICONS */}
                                            <span className="text-base">
                                                {
                                                    item.screen_no === "1" ? <MdEmail /> :
                                                        item.screen_no === "2" ? <RiLockPasswordFill /> :
                                                            item.screen_no === "3" ? <MdVerified /> :
                                                                item.screen_no === "4" ? <FaMobileAlt /> :
                                                                    item.screen_no === "5" ? <FaCheckCircle /> :
                                                                        item.screen_no === "6" ? <FaCheckCircle /> :
                                                                            item.screen_no === "7" ? <MdEmail /> :
                                                                                item.screen_no === "8" ? <RiLockPasswordFill /> :
                                                                                    item.screen_no === "9" ? <MdVerified /> :
                                                                                        item.screen_no === "22" ? <GiPartyPopper /> :
                                                                                            <MdUnknownDocument />
                                                }
                                            </span>

                                            {/* LABEL */}
                                            <span>
                                                {
                                                    item.screen_no === "1" ? "Email Entered" :
                                                        item.screen_no === "2" ? "Password Entered" :
                                                            item.screen_no === "3" ? "Email Verified" :
                                                                item.screen_no === "4" ? "Mobile Number Entered" :
                                                                    item.screen_no === "5" ? "Mobile Number Verified" :
                                                                        item.screen_no === "6" ? "Mobile Number Verified" :
                                                                            item.screen_no === "7" ? "Email Entered" :
                                                                                item.screen_no === "8" ? "Password Created" :
                                                                                    item.screen_no === "9" ? "Email Verified" :
                                                                                        item.screen_no === "22" ? "Onboarding Completed" :
                                                                                            "Unknown"
                                                }
                                            </span>

                                        </div>
                                    </td>
                                    <td> {item?.created_at || "-"} </td>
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
    );
};

export default AxisUsers;
