import React, { useEffect, useState } from 'react'
import { FaEye } from 'react-icons/fa6';
import { HiOutlineDocumentText } from 'react-icons/hi2';
import { IoIosArrowDown, IoMdDownload } from 'react-icons/io';
import { IoCloseSharp } from 'react-icons/io5';
import Select from 'react-select';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import { fetchUTIupdate } from '../../utilities/axios';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ReactPaginate from 'react-paginate';
import { MdCancel, MdCancelPresentation, MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import { FiSearch } from 'react-icons/fi';
import { AiOutlineClose } from 'react-icons/ai';
import LoaderWrapper from '../../component/loader/LoaderWrapper';

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { TbPackageExport } from 'react-icons/tb';
import { PiMicrosoftExcelLogoLight } from 'react-icons/pi';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { AiOutlineFilePdf } from "react-icons/ai";
import "../style/account.css"
import DatePicker from "react-datepicker";
import { RxCross2 } from "react-icons/rx";
const LectureLog = () => {
    const [popup, setPopup] = useState(false)
    const [selectedFields, setSelectedFields] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);
    const [selectedBank, setSelectedBank] = useState(null);
    const navigate = useNavigate();
    const token = useSelector((state) => state.login?.login?.token);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const itemsPerPage = 10;
    const [data, setData] = useState([])
    const [downloadData, setDownloadData] = useState([])
    const [loader, setLoader] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const [selectedDate, setSelectedDate] = useState(null);
    const [yearPicker, setYearPicker] = useState(null);
    const [monthPicker, setMonthPicker] = useState(null);

    const [selectedYear, setSelectedYear] = useState("");
    const [selectedMonth, setSelectedMonth] = useState("");


    // Get unique years from your data
    const years = Array.from(new Set(data.map(item => item.year))).sort((a, b) => b - a);
    const months = [
        { value: 1, label: "January" },
        { value: 2, label: "February" },
        { value: 3, label: "March" },
        { value: 4, label: "April" },
        { value: 5, label: "May" },
        { value: 6, label: "June" },
        { value: 7, label: "July" },
        { value: 8, label: "August" },
        { value: 9, label: "September" },
        { value: 10, label: "October" },
        { value: 11, label: "November" },
        { value: 12, label: "December" },
    ];
    const yearOptions = [
        ...new Set(data.map(item => item.year))
    ].filter(Boolean);




    const filteredData = selectedBank
        ? data.filter(item => item.bank_name === selectedBank.value)
        : data;


    const handleFieldSelect = (key) => {
        setSelectedFields((prev) =>
            prev.includes(key)
                ? prev.filter((item) => item !== key)
                : [...prev, key]
        );
    };

    const handleSelectRow = (id) => {
        setSelectedRows((prev) =>
            prev.includes(id)
                ? prev.filter((row) => row !== id)
                : [...prev, id]
        );
    };

    const fetchLedgerlist = async () => {

        const whereConditions = [
            { column: "transactions.status", operator: "=", value: "1" },
            { column: "transactions.cron_status", operator: "=", value: "1" },
            { column: "transactions.client_status", operator: "=", value: "1" }
        ];

        // Search
        if (searchQuery) {
            whereConditions.push({
                column: "users.business_name",
                operator: "like",
                value: searchQuery
            });
        }

        // Year filter
        if (selectedYear) {
            whereConditions.push({
                column: "year(transactions.created_at)",
                operator: "=",
                value: selectedYear
            });
        }

        // Month filter
        if (selectedMonth) {
            whereConditions.push({
                column: "month(transactions.created_at)",
                operator: "=",
                value: selectedMonth
            });
        }

        const requestData = {
            "Dname": "merchant_pay",
            "Tname": "transactions",
            "Cname": [
                "year(transactions.created_at) as year", "month(transactions.created_at) as Month", "transactions.mid", "business_name,count(*) as Count", "sum(transactionamount) as Amount", "sum(fees) as Haoda_Fee", "sum(gst) as Haoda_Gst", "(sum(axisfees)-(sum(axisfees)*18/100)) as Bank_fees_Gst", "(sum(axisfees)*18/100) as Bank_Gst", "sum(axisfees) as axisfees", "sum(totalwalletdeductionamount) as Total", "users.business_name"

            ],
            "Jtype": "inner join",
            "Jcondition": {
                "merchant_pay.users": "transactions.mid=users.id"
            },
            "GroupBy": ["year(transactions.created_at)", "month(transactions.created_at)", "transactions.mid", "business_name"],
            "Where": whereConditions,
            // "Order": { "wallet_receipt.id": "desc" },
            // "Search": searchQuery,
            "Limit": itemsPerPage,
            "Offset": currentPage * itemsPerPage
        };

        console.log(requestData)

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };
        console.log(payload)

        try {
            setLoader(true);
            const res = await fetchUTIupdate(payload, token, navigate);
            console.log("rejected res", res)
            const result = JSON.parse(decryptLocal(res?.data?.data));
            console.log("rejected res", result)

            const totalCount = parseInt(result[0]?.TotalCount || 0);

            console.log(totalCount)
            setTotalPages(Math.ceil(totalCount / itemsPerPage));
            console.log("total pages", totalPages)

            setData(result);
        } finally {
            setLoader(false);
        }
    };

    useEffect(() => {
        fetchLedgerlist()
    }, [searchQuery, selectedYear, selectedMonth, currentPage]);

    const handleClear = () => {
        setSearchQuery("");
        fetchLedgerlist();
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
        fetchLedgerlist();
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

    const handleView = (item) => {
        navigate(
            `/account/ledger/${item.mid}/${item.year}/${item.Month}`,
            {
                state: {
                    mid: item.mid,
                    year: item.year,
                    month: item.Month,
                    business_name: item.business_name,
                }
            }
        );
    };


    const fetchLedgerDetails = async (item) => {

        const requestData = {
            "Dname": "merchant_pay",
            "Tname": "transactions",
            "Cname": [
                "mid", "merchant_id", "beneficiaryname", "uniquereferencenumber", "beneficiary_code", "account_number", "ifsccode", "transactionamount", "transactioncurrency"
                , "transactiondate", "fees", "gst", "axisfees", "totalwalletdeductionamount", "networkId", "clienttransactionid", "clientbulkid", "cron_status", "reason", "utr",
                "created_at","(axisfees-(axisfees*18/100)) as Bank_fees_Gst", "(axisfees*18/100) as Bank_Gst", "updated_at"
            ],
            "Where": [
                {
                    "column": "transactions.status",
                    "operator": "=",
                    "value": "1"
                },
                {
                    "column": "transactions.cron_status",
                    "operator": "=",
                    "value": "1"
                },
                {
                    "column": "transactions.client_status",
                    "operator": "=",
                    "value": "1"
                },
                {
                    "column": "year(transactions.created_at)",
                    "operator": "=",
                    "value": item?.year
                },
                {
                    "column": "month(transactions.created_at)",
                    "operator": "=",
                    "value": item?.Month
                },
                {
                    "column": "mid",
                    "operator": "=",
                    "value": item?.mid
                }
            ],
        }

        console.log(requestData)

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };
        console.log(payload)

        try {
            const res = await fetchUTIupdate(payload, token, navigate);
            console.log("ledger details res", res)
            const result = JSON.parse(decryptLocal(res?.data?.data));
            console.log("ledger details res", result)
            handleDownloadExcel(result);
        } finally {

        }
    };


    const handleDownloadExcel = (excelRawData) => {
        if (!excelRawData || excelRawData.length === 0) return;

        const excelData = excelRawData.slice(1).map((item, index) => ({
            "S.No": index + 1,
            "Date": item.created_at || "-",
            "Merchant ID": item.merchant_id || "-",
            "Beneficiary Name": item.beneficiaryname || "-",
            "Beneficiary Code": item.beneficiary_code || "-",
            "Transaction ID": item.clienttransactionid || "-",
            "Account Number": item.account_number || "-",
            "IFSC Code": item.ifsccode || "-",
            "Payment Method": item.networkId || "-",
            "Transaction Amount": item.transactionamount || 0,
            "Charges": item.fees || 0,
            "Bank Charges": item.Bank_fees_Gst || 0,
            "GST": item.gst || 0,
            "Bank GST": item?.Bank_Gst || 0,
            "Reference Number": item.uniquereferencenumber || "-",
            "UTR": item.utr || "-"
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Ledger Details");

        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

        saveAs(
            new Blob([excelBuffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            }),
            "Ledger_Details.xlsx"
        );
    };

    const toggleExportMenu = () => {
        setIsOpen((prev) => !prev);
    }

    const formatExportData = () => {
        if (!filteredData || filteredData.length === 0) return [];

        return filteredData.slice(1).map((item, index) => ({
            sno: index + 1,
            date: `${item.year}-${item.Month}`,
            business_name: item.business_name || "-",
            count: item.Count || 0,
            amount: item.Amount || 0,
            haoda_fee: item.Haoda_Fee || 0,
            axis_fee: item.axisfees || 0,
            gst: item.Haoda_Gst || 0,
            gst_status: item.gst_status || "-"
        }));
    };

    const exportToPDF = () => {
        const exportData = formatExportData();
        if (exportData.length === 0) return;

        const doc = new jsPDF("l", "mm", "a4");

        doc.setFontSize(14);
        doc.text("Ledger Report", 14, 15);

        const tableColumn = [
            "S.No",
            "Date",
            "Business Name",
            "Txn Count",
            "Amount",
            "Charges",
            "Bank Charges",
            "GST",
            "Bank GST",
            "GST Status"
        ];

        const tableRows = exportData.map(item => [
            item.sno,
            item.date,
            item.business_name,
            item.count,
            ` Rs. ${item.amount}`,
            `Rs. ${item.haoda_fee}`,
            `Rs. ${item.bank_fee}`,
            `Rs. ${item.gst}`,
            `Rs. ${item.bank_gst}`,
            item.gst_status
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 25,
            styles: {
                fontSize: 8,
                cellPadding: 3
            },
            headStyles: {
                fillColor: [41, 128, 185]
            }
        });

        doc.save("Ledger_Report.pdf");
    };

    const exportToExcel = () => {
        const exportData = formatExportData();
        if (exportData.length === 0) return;

        const excelData = exportData.map(item => ({
            "S.No": item.sno,
            "Date": item.date,
            "Business Name": item.business_name,
            "Transaction Count": item.count,
            "Amount": item.amount,
            "Charges": item.haoda_fee,
            "Bank Charges": item.bank_fee,
            "GST": item.gst,
            "Bank GST": item.bank_gst,
            "GST Status": item.gst_status
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Ledger List");

        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

        saveAs(
            new Blob([excelBuffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            }),
            "Ledger_Report.xlsx"
        );
    };

    const getMonthName = (monthNumber) => {
        const months = [
            "January", "February", "March", "April",
            "May", "June", "July", "August",
            "September", "October", "November", "December"
        ];
        return months[monthNumber - 1] || "-";
    };

    const currentYear = new Date().getFullYear();

    useEffect(() => {
        if (selectedYear && monthPicker) {
            const d = new Date(monthPicker);
            d.setFullYear(selectedYear);
            setMonthPicker(d);
        }
    }, [selectedYear]);


    return (
        <div>
            <div className='flex justify-between flex-wrap items-center'>
                <div className='page__name'>Ledger List</div>
                <div className="flex justify-end gap-3 flex-wrap items-end mb-3">
                    <div className="search__container max-w-[250px] flex items-center px-4">
                        <input
                            type="text"
                            placeholder="Search Business Name..."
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

                    <div className="flex items-end gap-4 bg-gray-50 rounded-lg">

                        {/* YEAR PICKER */}
                        <div className="relative">
                            <label className="absolute -top-2 left-2 bg-gray-50 px-1 text-xs text-gray-500">
                                Year
                            </label>
                            {(yearPicker || monthPicker) && (
                                <button
                                    onClick={() => {
                                        setYearPicker(null);
                                        setMonthPicker(null);
                                        setSelectedYear("");
                                        setSelectedMonth("");
                                        setCurrentPage(0);
                                    }}
                                    className="flex items-center justify-end gap-1 py-2.5 px-1 absolute right-1"
                                    title="Clear filters"
                                >
                                    <span className='text-gray-600 cursor-pointer'> <RxCross2 /></span>
                                </button>
                            )}
                            <DatePicker
                                selected={yearPicker}
                                onChange={(date) => {
                                    setYearPicker(date);
                                    setSelectedYear(date.getFullYear());
                                    setMonthPicker(null);
                                    setSelectedMonth("");
                                    setCurrentPage(0);
                                }}
                                showYearPicker
                                dateFormat="yyyy"
                                placeholderText="Select Year"
                                className="border outline-none bg-white px-3 py-2 rounded w-[140px]"
                                popperPlacement="bottom-start"
                                popperPosition="fixed"
                                portalId="datepicker-portal"
                                maxDate={new Date()}
                            />
                        </div>

                        {/* MONTH PICKER */}
                        <div className="relative">
                            <label className="absolute -top-2 left-2 bg-gray-50 px-1 text-xs text-gray-500">
                                Month
                            </label>
                            {(monthPicker) && (
                                <button
                                    onClick={() => {
                                        // setYearPicker(null);
                                        setMonthPicker(null);
                                        // setSelectedYear("");
                                        setSelectedMonth("");
                                        setCurrentPage(0);
                                    }}
                                    className="flex items-center justify-end gap-1 py-2.5 px-1 absolute right-1"
                                    title="Clear filters"
                                >
                                    <span className='text-gray-600 cursor-pointer'> <RxCross2 /></span>
                                </button>
                            )}
                            <DatePicker
                                selected={monthPicker}
                                onChange={(date) => {
                                    setMonthPicker(date);
                                    setSelectedMonth(date.getMonth() + 1);
                                    setCurrentPage(0);
                                }}
                                showMonthYearPicker
                                dateFormat="MMMM"
                                placeholderText="Select Month"
                                disabled={!selectedYear}
                                className="border bg-white px-3 py-2 outline-none rounded w-[160px]"
                                popperPlacement="bottom-start"
                                popperPosition="fixed"
                                portalId="datepicker-portal"
                                renderCustomHeader={() => null}
                            />

                        </div>

                    </div>

                    <div className='relative'>
                        <div
                            className="export__container flex items-center justify-center py-2 gap-x-4 cursor-pointer"
                            onClick={toggleExportMenu}
                        >
                            <span><TbPackageExport className="export__icon" /></span>
                            <span className="text-sm font-semibold text-white block">Export</span>
                            <span className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}>
                                <IoIosArrowDown className="export__icon" />
                            </span>
                        </div>
                        <div className='absolute z-10'>
                            {isOpen && (
                                <div className="export__innerContainer flex flex-col mt-1 justify-center items-center">
                                    <div className="export__name flex items-center gap-x-2 py-2 cursor-pointer" onClick={exportToPDF}>
                                        Export PDF <AiOutlineFilePdf className="AiOutlineFilePdf" />
                                    </div>
                                    <div className="export__name flex items-center gap-x-2 py-2 cursor-pointer" onClick={exportToExcel}>
                                        Export Excel <PiMicrosoftExcelLogoLight className="PiMicrosoftExcelLogoLight" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    {/* <div className=" w-64">
                    <Select
                        options={bankOptions}
                        value={selectedBank}
                        onChange={(option) => setSelectedBank(option)}
                        placeholder="Bankwise Filter"
                        isClearable
                    />
                </div> */}

                    <div>
                        {selectedRows.length > 0 && (
                            <button className="px-4 py-2 flex items-center gap-2 text-xs bg-blue-600 text-white rounded-md">
                                <IoMdDownload /> Download Selected
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <div className='tableList__container'>
                <table>
                    <thead>
                        <tr>
                            <th>S.No</th>
                            <th>Date</th>
                            {/* <th>MID</th> */}
                            <th>Business Name</th>
                            {/* <th>Bank Name</th> */}
                            {/* <th>Amount / Subscription</th> */}
                            <th>Transaction Count</th>
                            {/* <th>Failed Transaction Count</th> */}
                            <th>Amount Transfer</th>
                            {/* <th>Refund Amount</th> */}
                            <th>Charges</th>
                            {/* <th>Bank Charges</th> */}
                            <th>GST</th>
                            {/* <th>Bank GST</th> */}
                            <th>Axis Fees</th>
                            <th>GST Number</th>
                            <th>GST Status</th>
                            <th>GST Active Date</th>
                            <th>File GST</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loader ? (
                            <tr className='py-10'>
                                <td colSpan="11" className="text-center"><LoaderWrapper isLoading={loader} /></td>
                            </tr>
                        ) : filteredData?.length > 0 ? (
                            filteredData.slice(1).map((item, index) => (

                                <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                                    {/* <td>
                                        <input
                                            type="checkbox"
                                            checked={selectedRows.includes(item.mid)}
                                            onChange={() => handleSelectRow(item.mid)}
                                        />
                                    </td> */}

                                    <td>{currentPage * itemsPerPage + index + 1}</td>
                                    <td> {item?.year || "-"} - {getMonthName(item?.Month)}</td>
                                    {/* <td>{item?.mid || "-"}</td> */}
                                    <td>{item?.business_name || "-"}</td>
                                    {/* <td>
                                        {item.bank_name === "1" ? "Canara Bank"
                                            : item.bank_name === "2" ? "Union Bank"
                                                : item.bank_name === "3" ? "SIB"
                                                    : item.bank_name === "4" ? "Axis Bank"
                                                        : item.bank_name === "5" ? "Collection"
                                                            : "Unknown"}
                                    </td> */}


                                    {/* <td> ₹ {item?.Amount || "0"}</td> */}
                                    <td className='text-left'>{item?.Count || 0}</td>
                                    {/* <td>{item?.failed_transaction || 0}</td> */}
                                    <td className='text-left'>₹ {item?.Amount || "-"}</td>
                                    {/* <td>₹ {item?.refund_amount || "-"}</td> */}
                                    <td className='text-left'>₹ {item?.Haoda_Fee || "0"}</td>
                                    {/* <td className='text-left'>₹ {item?.Bank_fees_Gst || "-"}</td> */}
                                    <td className='text-left'>₹ {item?.Haoda_Gst || "0"}</td>
                                    {/* <td className='text-left'>₹ {item?.Bank_Gst || "-"}</td> */}
                                    <td className='text-left'>₹ {item?.axisfees || "0"}</td>

                                    {/* GST Status with colors */}
                                    <td className='text-left'>{item?.gst || "-"}</td>
                                    <td>
                                        <span className={
                                            item?.gst_status === "Active"
                                                ? "text-green-600 font-semibold"
                                                : "text-red-600 font-semibold"
                                        }>{item?.gst_status || "-"}</span>
                                    </td>

                                    <td>{item?.gst_active_date || "-"}</td>

                                    {/* File GST Action */}
                                    <td className='flex justify-center items-center'>
                                        <button
                                            className="edit-tooltip-btn"
                                        >
                                            <HiOutlineDocumentText size={14} />
                                            <span className='edit-tooltip'>View</span>
                                        </button>
                                    </td>
                                    <td>
                                        <div className='flex items-center gap-2'>
                                            <button
                                                onClick={() => handleView(item)}
                                                className="edit-tooltip-btn"
                                            >
                                                <FaEye size={14} />
                                                <span className='edit-tooltip'>View</span>
                                            </button>
                                            <button
                                                onClick={() => fetchLedgerDetails(item)}
                                                className="download-tooltip-btn"
                                            >
                                                <IoMdDownload size={14} />
                                                <span className='download-tooltip'>Download</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="15" className="text-center py-4">
                                   No ledger records available
                                </td>
                            </tr>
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
        </div>
    )
}

export default LectureLog

const PopperContainer = ({ children }) => {
    return (
        <div style={{ zIndex: 99999, position: "absolute" }}>
            {children}
        </div>
    );
};