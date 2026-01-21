import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { FaUserAlt, FaCoins, FaExchangeAlt, FaChartLine } from "react-icons/fa";
import { useSelector } from "react-redux";
import { decryptLocal, encryptLocal } from "../../utilities/crypto";
import { fetchUTIupdate } from "../../utilities/axios";
import ReactPaginate from "react-paginate";
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from "react-icons/md";
import { FiSearch } from "react-icons/fi";
import { AiOutlineClose } from "react-icons/ai";
import LoaderWrapper from "../../component/loader/LoaderWrapper";

const quickStats = [
  { title: "Active Users", value: "12,450", icon: <FaUserAlt />, color: "#4E2AAD" },
  { title: "Total Balance", value: "₹18.6 Cr", icon: <FaCoins />, color: "#0A84FF" },
  { title: "Transactions Today", value: "3,240", icon: <FaExchangeAlt />, color: "#34C759" },
  { title: "Revenue Growth", value: "12.4%", icon: <FaChartLine />, color: "#FF9F0A" },
];

const chartData = [
  { day: "Mon", revenue: 1 },
  { day: "Tue", revenue: 2 },
  { day: "Wed", revenue: 1 },
  { day: "Thu", revenue: 3.0 },
  { day: "Fri", revenue: 2.8 },
  { day: "Sat", revenue: 3.5 },
  { day: "Sun", revenue: 4.0 },
];

const transactions = [
  { customer: "Arun", type: "Savings", amount: "₹1,20,000", status: "Success" },
  { customer: "Divya", type: "Current", amount: "₹65,000", status: "Pending" },
  { customer: "Karthik", type: "Savings", amount: "₹3,10,000", status: "Success" },
  { customer: "Sonal", type: "Current", amount: "₹90,000", status: "Failed" },
];

const BankingDashboardNew = () => {
  const navigate = useNavigate();
  const token = useSelector((state) => state.login?.login?.token);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10;
  const [data, setData] = useState([])
  const [loader, setLoader] = useState(false);

  const fetchLedgerlist = async () => {

    const requestData = {
      "Dname": "merchant_pay",
      "Tname": "wallet_receipt",
      "Cname": [
        "wallet_receipt.mid",
        "users.business_name",
        "COALESCE(SUM(wallet_receipt.amount), 0) AS Wallet_Loaded",
        "COALESCE(payout.amount, 0) AS Trans_Amount",
        "COALESCE(payout.Count, 0) AS Trans_Count",
        "COALESCE(payout.IMPS, 0) AS IMPS",
        "COALESCE(payout.NEFT, 0) AS NEFT",
        "COALESCE(payout.RTGS, 0) AS RTGS",
        "COALESCE(payout.total_amount, 0) AS Haoda_Fee_GSt",
        "COALESCE(payout.axisfees, 0) AS bank_Fee_GSt",
        "COALESCE(payout.totalwalletdeductionamount, 0) AS Total",
        "COALESCE(refund.Pending_Refund, 0) AS Pending_Refund",
        "balance.wallet_inamount AS Wallet_balance",
        "(COALESCE(SUM(wallet_receipt.amount), 0) - COALESCE(payout.totalwalletdeductionamount, 0) - COALESCE(refund.Pending_Refund, 0)) =  balance.wallet_inamount as status",
        "(COALESCE(SUM(wallet_receipt.amount), 0) - COALESCE(payout.totalwalletdeductionamount, 0) - balance.wallet_inamount - COALESCE(refund.Pending_Refund, 0)) AS different"
      ],
      "Jtype": "left join",
      "Jcondition": {
        "(SELECT mid, SUM(CASE WHEN networkId = 'IMPS' THEN 1 END) AS IMPS, SUM(CASE WHEN networkId IN ('NEFT','N') THEN 1 END) AS NEFT, SUM(CASE WHEN networkId = 'R' THEN 1 END) AS RTGS, COUNT(*) AS Count, SUM(transactionamount) AS amount, SUM(fees) + SUM(gst) AS total_amount, SUM(axisfees) AS axisfees, SUM(totalwalletdeductionamount) AS totalwalletdeductionamount FROM merchant_pay.transactions WHERE status = '1' AND cron_status = '1' GROUP BY mid) payout": "wallet_receipt.mid = payout.mid",
        "(SELECT mid, SUM(totalwalletdeductionamount) AS Pending_Refund FROM merchant_pay.transactions WHERE status = '1' AND cron_status = '3' GROUP BY mid) refund": "wallet_receipt.mid = refund.mid",
        "(SELECT mid, wallet_inamount FROM merchant_pay.merchants) balance": "wallet_receipt.mid = balance.mid",
        "(SELECT id, business_name FROM merchant_pay.users) users": "wallet_receipt.mid = users.id"
      },
      "Where": [
        {
          "column": "wallet_receipt.status",
          "operator": "=",
          "value": "1"
        },
        {
          column: "users.business_name",
          operator: "like",
          value: searchQuery
        }
      ],
      "GroupBy": ["wallet_receipt.mid"],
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
  }, [searchQuery]);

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
    <div className="min-h-screen space-y-6">

      <div className="flex justify-between">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h3>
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
      </div>
      <div className="tableList__container">
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>MID</th>
              <th>Business name</th>
              <th>IMPS</th>
              <th>NEFT</th>
              <th>RTGS</th>
              <th> Transaction Amount</th>
              <th> Transaction Count</th>
              <th>wallet amount</th>
              <th>Haoda GST</th>
              <th>Bank GST</th>
              <th>Status</th>
              <th>Difference</th>
            </tr>
          </thead>
          <tbody>
            {loader ? (
              <tr className='py-10'>
                <td colSpan="11" className="text-center"><LoaderWrapper isLoading={loader} /></td>
              </tr>
            ) : data?.length > 1 ? (data.slice(1).map((tx, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{tx.mid}</td>
                <td>{tx.business_name}</td>
                <td>{tx.IMPS}</td>
                <td>{tx.NEFT}</td>
                <td>{tx.RTGS}</td>
                <td>{tx.Trans_Amount}</td>
                <td>{tx.Trans_Count}</td>
                <td>{tx.Wallet_balance}</td>
                <td>{tx.Haoda_Fee_GSt}</td>
                <td>{tx.bank_Fee_GSt}</td>
                <td>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${tx.status === "1" ? "bg-green-100 text-green-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                    {tx.status === "1" ? "Recon" : "Issue"}
                  </span>
                </td>
                <td>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${tx.different === "0.00" ? "bg-green-100 text-green-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                    {tx.different}
                  </span>
                </td>
              </tr>
            ))
            ) : (
              <tr><td colSpan="12" className='text-center'>No pending requests available</td></tr>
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
  );
};

export default BankingDashboardNew;
