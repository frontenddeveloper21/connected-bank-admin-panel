import React, { useEffect, useState } from 'react'

// React Icon
import { MdCurrencyRupee, MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from "react-icons/md";
import { FaSortAmountUp } from "react-icons/fa";
import { TbCalendarMonth } from "react-icons/tb";
import { CgCalendarToday } from "react-icons/cg";
import { IoCloseSharp } from "react-icons/io5";
import { MdKeyboardArrowDown } from "react-icons/md";
import { FaArrowUpRightDots } from "react-icons/fa6";

// Select library
import Selected from 'react-select';
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux';
import { decrypt, encyrpt } from '../../utilities/CryptoTwo';
import { axisTransList } from '../../utilities/axios';
import { axisTransListSuccess } from './AxisSlice';
import { gettelemetry } from '../../utilities/Api.config';
import { AxiosError } from '../../utilities/SessionExpiry';
import dayjs from 'dayjs';
import { Dot } from 'lucide-react';
import ReactPaginate from 'react-paginate';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { FiSearch } from 'react-icons/fi';
import { AiOutlineClose } from 'react-icons/ai';

const AxisTransaction = () => {
    const [loader, setLoader] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const token = useSelector((state) => state.login?.login?.token);

    const axisTransListt = useSelector(state => state.axis.axisTransList);

    const itemsPerPage = 10;
    const [mainSelection, setMainSelection] = useState(null);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [popup, setPopup] = useState(false)

    const handlePopup = () => {
        setPopup(!popup)
    }

    const [isOpen, setIsOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState("Select Status");

    const options = ["Follow", "Completed", "In progress"];

    const handleSelect = (status) => {
        setSelectedStatus(status);
        setIsOpen(false);
    };

    const fetchTransactionList = async () => {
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

            const encryptedData = encyrpt(JSON.stringify(data));
            const bodyData = { data: encryptedData };
            const response = await axisTransList(url, token, navigate, bodyData);
            const decryptData = decrypt(response?.data?.data);
            const userData = JSON.parse(decryptData);
            console.log("User data:", userData);
            const total = parseInt(userData?.totalCount) || 0;
            setTotalPages(Math.ceil(total / itemsPerPage));
            dispatch(axisTransListSuccess(userData?.data));
            console.log("dispatch", userData?.data)
        } catch (error) {
            AxiosError(navigate, error);
        } finally {
            setLoader(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchTransactionList();
        }
    }, [token, currentPage, searchQuery, mainSelection]);

    const handleClear = () => {
        setSearchQuery("");
        fetchTransactionList({ token, page: currentPage });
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
        fetchTransactionList({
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
        } else {
            setSearchQuery(value);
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

            <div className='flex items-center justify-between px-1'>
                <span className='tableHeader__title text-black block'>Transactions</span>
                <div className="search__container flex items-center px-4">
                    <input
                        type="text"
                        placeholder="Search Referance Number..."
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
                            <th>Referance Number</th>
                            <th>Name</th>
                            <th>Amount</th>
                            <th>Account Number</th>
                            <th>IFSC Code</th>
                            <th>Bank Name</th>
                            <th>Status</th>
                            <th>OTP Status</th>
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
                        ) : axisTransListt?.length > 0 ? (
                            axisTransListt?.map((item, index) => (
                                <tr key={item?.id}>
                                    <td>{currentPage * itemsPerPage + (index + 1)}</td>

                                    <td>{item?.merchant_id}</td>
                                    <td>{item?.uniquereferencenumber} {item?.uniquereferenceid}</td>
                                    <td>{item?.beneficiaryname}</td>
                                    <td>₹{item?.transactionamount}</td>
                                    <td>{item?.beneficiaryaccountnumber}{item?.account_number}</td>
                                    <td>{item?.ifsccode} {item?.beneficiarybankifsc}</td>
                                    <td>{item?.beneficiarybankname || "-"}</td>
                                    <td className="flex justify-center">
                                        {item?.login_type === 2 && (
                                            item?.cron_status === "1" ? (
                                                <span className="px-3 py-1 rounded-lg text-white bg-green-500">
                                                    Success
                                                </span>
                                            ) : item?.cron_status === "2" ? (
                                                <span className="px-3 py-1 rounded-lg text-white bg-yellow-500">
                                                    Pending
                                                </span>
                                            ) : item?.cron_status === "0" ? (
                                                item?.status === "2" ? (
                                                    <span className="px-3 py-1 rounded-lg text-white bg-red-600">
                                                        Rejected
                                                    </span>
                                                ) : (
                                                    <span className="px-3 py-1 rounded-lg text-white bg-blue-500">
                                                        Initiated
                                                    </span>
                                                )
                                            ) : item?.cron_status === "3" || item?.cron_status === "4" ? (
                                                <span className="px-3 py-1 rounded-lg text-white bg-red-500">
                                                    Failure
                                                </span>
                                            ) : null
                                        )}

                                        {item?.login_type === 1 && (
                                            item?.cron_status === "1" ? (
                                                <span className="px-3 py-1 rounded-lg text-white bg-green-500">
                                                    Success
                                                </span>
                                            ) : item?.cron_status === "2" ? (
                                                <span className="px-3 py-1 rounded-lg text-white bg-yellow-500">
                                                    Pending
                                                </span>
                                            ) : item?.cron_status === "0" ? (
                                                item?.status === "2" ? (
                                                    <span className="px-3 py-1 rounded-lg text-white bg-red-600">
                                                        Rejected
                                                    </span>
                                                ) : (
                                                    <span className="px-3 py-1 rounded-lg text-white bg-blue-500">
                                                        Initiated
                                                    </span>
                                                )
                                            ) : item?.cron_status === "3" ||
                                                item?.cron_status === "4" ||
                                                item?.cron_status === "5" ? (
                                                <span className="px-3 py-1 rounded-lg text-white bg-red-500">
                                                    Failure
                                                </span>
                                            ) : null
                                        )}

                                    </td>
                                    <td>
                                        {item?.login_type === 2 && (
                                            item?.status === "1" ? (
                                                <span>
                                                    OTP Submit
                                                </span>
                                            ) : item?.status === "2" ? (
                                                <span>
                                                    OTP Rejected
                                                </span>
                                            ) : item?.status === "0" ? (
                                                <span>
                                                    OTP Send
                                                </span>
                                            ) : "-"
                                        )}

                                        {item?.login_type === 1 && (
                                            item?.status === "1" ? (
                                                <span>
                                                    OTP Submit
                                                </span>
                                            ) : item?.status === "3" ? (
                                                <span>
                                                    OTP Failure
                                                </span>
                                            ) : item?.status === "0" ? (
                                                <span>
                                                    OTP Send
                                                </span>
                                            ) : "-"
                                        )}
                                    </td>
                                    <td>{dayjs(item?.created_at || "-").format("DD-MM-YYYY" || "-")}</td>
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
                    breakClassName="text-blsck"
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

            {/* Add Lead Popup */}

            <div className={`popup__container ${popup ? "open" : ""} flex justify-center`}>
                <div className='popup__content w-3/5 lg:w-1/3 px-5 py-7'>
                    <div className='flex items-center'>
                        <span className='add__departName block'>Add Lead</span>
                        <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
                            <span> <IoCloseSharp className='close__icon' /> </span>
                        </div>
                    </div>
                    <form className='flex flex-col gap-y-3 mt-10'>
                        <div>
                            <span className='input__label mb-2 block'>User Name</span>
                            <input className='popup__input px-4' placeholder='Enter User Name' />
                        </div>
                        <div>
                            <span className='input__label mb-2 block'>Email</span>
                            <input className='popup__input px-4' placeholder='Enter Email' />
                        </div>
                        <div>
                            <span className='input__label mb-2 block'>Phone Number</span>
                            <input className='popup__input px-4' placeholder='Enter Phone Number' />
                        </div>
                        <div>
                            <span className='input__label mb-2 block'>Assigned By</span>
                            <Selected />
                        </div>
                        <div>
                            <span className='input__label mb-2 block'>Status</span>
                            <div className='w-full'>
                                <div className='relative w-full'>
                                    <div
                                        className="cursor-pointer addLead__sales flex justify-between items-center px-4"
                                        onClick={() => setIsOpen(!isOpen)}
                                    >
                                        <span className='block text-sm text-white'> {selectedStatus} </span>
                                        <span
                                            className={`transform transition-transform duration-300 MdKeyboardArrowDown text-white ${isOpen ? "rotate-180" : "rotate-0"
                                                }`}
                                        >
                                            <MdKeyboardArrowDown />
                                        </span>
                                    </div>
                                    {isOpen && (
                                        <div className="absolute w-full mt-1 status__salesCon z-10">
                                            {options.map((option, index) => (
                                                <div
                                                    key={index}
                                                    className="p-2 cursor-pointer text-sm text-white"
                                                    onClick={() => handleSelect(option)}
                                                >
                                                    {option}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className='mt-10'>
                            <button className='submit__btn w-full h-12'>Submit</button>
                        </div>
                    </form>
                </div>
            </div>

        </div>
    )
}

export default AxisTransaction