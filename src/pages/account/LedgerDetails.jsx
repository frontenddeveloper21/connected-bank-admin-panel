import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import { fetchUTIupdate } from '../../utilities/axios';
import ReactPaginate from 'react-paginate';
import { MdArrowBackIosNew, MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { FiSearch } from 'react-icons/fi';
import { AiOutlineClose } from 'react-icons/ai';

const LedgerDetails = () => {
    const { mid, year, month } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const token = useSelector((state) => state.login?.login?.token);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const itemsPerPage = 10;
    const [data, setData] = useState([])
    const [loader, setLoader] = useState(false);

    console.log("MID:", mid);
    console.log("Year:", year);
    console.log("Month:", month);

    // Optional (from state)
    const business = ("Business Name:", location.state?.business_name);


    const fetchLedgerlist = async () => {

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
                    "value": year
                },
                {
                    "column": "month(transactions.created_at)",
                    "operator": "=",
                    "value": month
                },
                {
                    "column": "mid",
                    "operator": "=",
                    "value": mid
                },{ "column": "utr", "operator": "like", "value": searchQuery }
            ],
            "Limit": itemsPerPage,
            "Offset": currentPage * itemsPerPage
        }

        console.log(requestData)

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };
        console.log(payload)

        try {
            setLoader(true);
            const res = await fetchUTIupdate(payload, token, navigate);
            console.log("ledger details res", res)
            const result = JSON.parse(decryptLocal(res?.data?.data));
            console.log("ledger details res", result)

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
    }, [searchQuery, currentPage]);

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

    return (
        <div>
            <Link
                to="/account/leger"
                className="inline-flex items-center gap-2 cursor-pointer px-4 mb-4 py-2 text-sm font-medium 
               text-white bg-blue-600 rounded-lg
               hover:bg-blue-700 transition-all duration-200"
            >
                <MdArrowBackIosNew />
                Back
            </Link>
            <div className="flex justify-between items-center gap-3 mb-3">
                <div>
                    <div className='font-semibold text-lg'>{business}</div>
                </div>
                <div className="search__container max-w-[250px] flex items-center px-4">
                    <input
                        type="text"
                        placeholder="Search UTR Number..."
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
                            <th>Date</th>
                            <th>Merchant ID</th>
                            <th>Beneficiary Name</th>
                            <th>Beneficiary code</th>
                            <th>Transaction ID</th>
                            <th>Account Number</th>
                            <th>IFSC Code</th>
                            <th>Payment Method</th>
                            <th>Transaction Amount</th>
                            <th>Charges</th>
                            {/* <th>Bank Charges</th> */}
                            <th>GST</th>
                            {/* <th>Bank GST</th> */}
                            <th>Axis Fees</th>
                            <th>Reference number</th>
                            <th>UTR</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loader ? (
                            <tr className='py-10'>
                                <td colSpan="11" className="text-center"><LoaderWrapper isLoading={loader} /></td>
                            </tr>
                        ) : data?.length > 0 ? (
                            data.slice(1).map((item, index) => (
                                
                                <tr key={index}>

                                    <td>{currentPage * itemsPerPage + index + 1}</td>
                                    <td> {item?.created_at || "-"}</td>
                                    <td>{item?.merchant_id || "-"}</td>
                                    <td>{item?.beneficiaryname || "-"}</td>

                                    <td> {item?.beneficiary_code || "-"}</td>
                                    <td>{item?.clienttransactionid || "-"}</td>
                                    <td>{item?.account_number || "-"}</td>
                                    <td> {item?.ifsccode || "-"}</td>
                                    <td> {item?.networkId || "-"}</td>
                                    <td>₹ {item?.transactionamount || "0"}</td>
                                    <td>₹ {item?.fees || "0"}</td>
                                    {/* <td>₹ {item?.Bank_fees_Gst || "0"}</td> */}
                                    <td>₹ {item?.gst || "0"}</td>
                                    {/* <td>₹ {item?.Bank_Gst || "0"}</td> */}
                                    <td>{item?.axisfees}</td>
                                    <td>{item?.uniquereferencenumber || "-"}</td>
                                    <td>{item?.utr || "-"}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="15" className="text-center py-4">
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

export default LedgerDetails