import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { BiEditAlt } from 'react-icons/bi';
import { IoClose, IoCloseSharp } from 'react-icons/io5';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import { AiOutlineClose } from 'react-icons/ai';
import { FiDownload, FiSearch } from 'react-icons/fi';
import { ArrowDownCircle, ArrowUpCircle, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import { fetchUTIupdate, insertApi, updateUTIupdate } from '../../utilities/axios';
import { ToastSuccess } from '../../utilities/toast';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import SpinLoader from '../../component/loader/SpinLoader';
import "../style/popup.css"

import * as XLSX from "xlsx";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import "antd/dist/reset.css";

const { RangePicker } = DatePicker;

const UTRList = () => {

    const navigate = useNavigate();
    const token = useSelector((state) => state.login?.login?.token);

    const [data, setData] = useState([]);
    const [approvedData, setApprovedData] = useState([]);
    const [approvedDataExcel, setApprovedDataExcel] = useState([]);
    const [rejectedData, setRejectedData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");

    const [popup, setPopup] = useState(false);
    const [addPopup, setAddPopup] = useState(false);
    const [addType, setAddType] = useState("");
    const [addForm, setAddForm] = useState({
        numerical_id: "",
        inwards_id: "",
        amount: "",
        open_balance: "",
        close_balance: "",
        remark: ""
    });

    const [id, setId] = useState("");
    const [rejectId, setRejectId] = useState("");
    const [openBalance, setOpenBalance] = useState("");
    const [closeBalance, setCloseBalance] = useState(0);
    const [mid, setMid] = useState("");
    const [addMid, setAddMid] = useState("");
    const [dateRange, setDateRange] = useState(null);

    const [loader, setLoader] = useState(false);
    const [rejLoader, setRejLoader] = useState(null);

    const [active, setActive] = useState(0);

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const itemsPerPage = 10;
    const [rejectPopup, setRejectPopup] = useState(false)

    const handleRejectPopup = (item) => {
        setRejectPopup(!rejectPopup)
        setRejectId(item?.id)
        setRejectRemark("")
        setRejectRemarkError("");
    }

    const resetPage = () => setCurrentPage(0);

    // -------------------------
    // FETCH PENDING
    // -------------------------
    const fetchUtrUpdate = async () => {

        const requestData = {
            "Dname": "merchant_pay",
            "Tname": "wallet_receipt",
            "Cname": [
                "wallet_receipt.id",
                "wallet_receipt.mid",
                "wallet_receipt.merchant_id",
                "name",
                "path",
                "wallet_receipt.created_at",
                "merchants.wallet_inamount"
            ],
            "Jtype": "inner join",
            "Jcondition": {
                "merchant_pay.merchants": "merchants.mid=wallet_receipt.mid",
                "merchant_pay.users": "merchants.mid=users.id"
            },
            "Where": [{ "column": "wallet_receipt.status", "operator": "=", "value": "0" }],
            "Order": { "wallet_receipt.id": "desc" },
            "Search": "",
            "Limit": itemsPerPage,
            "Offset": currentPage * itemsPerPage
        };

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };

        console.log(payload)

        try {
            setLoader(true);
            const res = await fetchUTIupdate(payload, token, navigate);
            const decrypted = decryptLocal(res?.data?.data);
            const result = JSON.parse(decrypted);
            console.log("pending res", result)
            const totalCount = parseInt(result[0]?.TotalCount);
            setTotalPages(Math.ceil(totalCount / itemsPerPage));

            setData(result);
        } finally {
            setLoader(false);
        }
    };


    const startDate = dateRange?.[0]?.format("YYYY-MM-DD 00:00:00");
    const endDate = dateRange?.[1]?.format("YYYY-MM-DD 23:59:59");


    const fetchUtrApproced = async () => {

        const whereConditions = [
            { column: "wallet_receipt.status", operator: "=", value: "1" },
            {
                column: "wallet_receipt.utr_number",
                operator: "like",
                value: searchQuery
            }
        ];

        if (startDate) {
            whereConditions.push({
                column: "wallet_receipt.created_at",
                operator: ">=",
                value: startDate
            });
        }

        if (endDate) {
            whereConditions.push({
                column: "wallet_receipt.created_at",
                operator: "<=",
                value: endDate
            });
        }

        const requestData = {
            Dname: "merchant_pay",
            Tname: "wallet_receipt",
            Cname: [
                "wallet_receipt.id",
                "wallet_receipt.mid",
                "wallet_receipt.updated_at",
                "wallet_receipt.merchant_id",
                "name",
                "path",
                "wallet_receipt.amount",
                "wallet_receipt.open_balance",
                "wallet_receipt.close_balance",
                "wallet_receipt.created_at",
                "merchants.wallet_inamount",
                "wallet_receipt.remarks",
                "wallet_receipt.utr_number",
                "wallet_receipt.source",
            ],
            Jtype: "inner join",
            Jcondition: {
                "merchant_pay.merchants": "merchants.mid=wallet_receipt.mid",
                "merchant_pay.users": "merchants.mid=users.id"
            },
            Where: whereConditions,
            Order: { "wallet_receipt.id": "desc" },
            Limit: itemsPerPage,
            Offset: currentPage * itemsPerPage
        };

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };

        try {
            setLoader(true);
            const res = await fetchUTIupdate(payload, token, navigate);
            const result = JSON.parse(decryptLocal(res?.data?.data));
            console.log("approved result", result)
            const totalCount = parseInt(result[0]?.TotalCount || 0);
            setTotalPages(Math.ceil(totalCount / itemsPerPage));
            setApprovedData(result);
        } finally {
            setLoader(false);
        }
    };



    const fetchUtrApprovedExcel = async () => {
        const whereConditions = [
            { column: "wallet_receipt.status", operator: "=", value: "1" },
            {
                column: "wallet_receipt.utr_number",
                operator: "like",
                value: searchQuery
            }
        ];

        if (startDate) {
            whereConditions.push({
                column: "wallet_receipt.created_at",
                operator: ">=",
                value: startDate
            });
        }

        if (endDate) {
            whereConditions.push({
                column: "wallet_receipt.created_at",
                operator: "<=",
                value: endDate
            });
        }

        const requestData = {
            Dname: "merchant_pay",
            Tname: "wallet_receipt",
            Cname: [
                "wallet_receipt.id",
                "wallet_receipt.mid",
                "wallet_receipt.updated_at",
                "wallet_receipt.merchant_id",
                "name",
                "path",
                "wallet_receipt.amount",
                "wallet_receipt.open_balance",
                "wallet_receipt.close_balance",
                "wallet_receipt.created_at",
                "merchants.wallet_inamount",
                "wallet_receipt.remarks",
                "wallet_receipt.utr_number",
                "wallet_receipt.source",
            ],
            Jtype: "inner join",
            Jcondition: {
                "merchant_pay.merchants": "merchants.mid=wallet_receipt.mid",
                "merchant_pay.users": "merchants.mid=users.id"
            },
            Where: whereConditions,
            Order: { "wallet_receipt.id": "desc" },
            "Limit": 1000,
            "Offset": currentPage * itemsPerPage
        };

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };

        try {
            const res = await fetchUTIupdate(payload, token, navigate);
            const result = JSON.parse(decryptLocal(res?.data?.data));
            console.log("approved res", result)

            setApprovedDataExcel(result);
        } finally {
        }
    };


    // -------------------------
    // FETCH REJECTED
    // -------------------------
    const fetchRejected = async () => {

        const requestData = {
            "Dname": "merchant_pay",
            "Tname": "wallet_receipt",
            "Cname": [
                "wallet_receipt.id",
                "wallet_receipt.mid",
                "wallet_receipt.updated_at",
                "wallet_receipt.merchant_id",
                "name",
                "path",
                "wallet_receipt.amount",
                "wallet_receipt.open_balance",
                "wallet_receipt.close_balance",
                "wallet_receipt.created_at",
                "merchants.wallet_inamount",
                "wallet_receipt.remarks"
            ],
            "Jtype": "inner join",
            "Jcondition": {
                "merchant_pay.merchants": "merchants.mid=wallet_receipt.mid",
                "merchant_pay.users": "merchants.mid=users.id"
            },
            "Where": [{ "column": "wallet_receipt.status", "operator": "=", "value": "2" }],
            "Order": { "wallet_receipt.id": "desc" },
            "Search": "",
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

            setRejectedData(result);
        } finally {
            setLoader(false);
        }
    };


    // -------------------------
    // OPEN POPUP
    // -------------------------
    const handlePopup = (item) => {
        setId(item?.id);
        setOpenBalance(item?.wallet_inamount);
        setMid(item?.merchant_id);

        setFormData({ utr: "", amount: "", remark: "" });
        setFormDataError({ utr: "", amount: "", remark: "" });

        setPopup(true);
    };


    // -------------------------
    // FORM DATA
    // -------------------------
    const [formData, setFormData] = useState({
        utr: "",
        amount: "",
        remark: ""
    });

    const [formDataError, setFormDataError] = useState({});
    const [rejectRemark, setRejectRemark] = useState("");
    const [rejectRemarkError, setRejectRemarkError] = useState("");

    const handleInput = (e) => {
        const { name, value } = e.target;

        const numberRegex = /^\d*\.?\d{0,2}$/;
        const textRegex = /^[A-Za-z0-9\s,()]*$/;
        const amountRegex = /^\d*\.?\d{0,2}$/;
        const utrRegex = /^[A-Za-z0-9]*$/;

        if ((name === "remark") && textRegex.test(value)) {
            setFormData({ ...formData, [name]: value });
        }

        if (name === "amount" && amountRegex.test(value)) {
            setFormData(prev => ({ ...prev, amount: value }));
            return;
        }

        if (name === "utr" && utrRegex.test(value)) {
            setFormData(prev => ({ ...prev, utr: value }));
            return;
        }

        setFormDataError({ ...formDataError, [name]: "" });

    };


    const handleAddPopupInput = (e) => {
        const { name, value } = e.target;

        const decimalRegex = /^\d*\.?\d{0,2}$/;
        const textRegex = /^[A-Za-z0-9\s,()]*$/;
        const alphaNumericRegex = /^[A-Za-z0-9]*$/;
        const utrRegex = /^[A-Za-z0-9]*$/;
        const amountRegex = /^\d*\.?\d{0,2}$/;



        if (name === "numerical_id") {
            if (alphaNumericRegex.test(value)) {
                setAddForm(prev => ({ ...prev, numerical_id: value }));
                setMidError("");
                checkMID(value);
            }
            return;
        }

        // ✅ Amount with decimal (max 2 digits)
        if (name === "amount" && amountRegex.test(value)) {
            setAddForm(prev => ({ ...prev, amount: value }));
            return;
        }

        if (name === "remark" && textRegex.test(value)) {
            setAddForm(prev => ({ ...prev, [name]: value }));
            return;
        }
        if (name === "inwards_id" && utrRegex.test(value)) {
            setAddForm(prev => ({ ...prev, inwards_id: value }));
            return;
        }


    };



    const openAddPopup = (type) => {
        setAddType(type);
        setAddForm({
            amount: "",
            open_balance: "",
            close_balance: "",
            remark: "",
            numerical_id: "",
            inwards_id: ""
        });
        setFormDataError({})
        setMid("")
        setMidError("")
        setAddPopup(!addPopup);

    };


    useEffect(() => {
        let value = 0;

        if (addType === "pending" || addType === "approved" || addType === "rejected") {
            value = Number(addForm.open_balance || 0) - Number(addForm.amount || 0);
        }

        setAddForm((p) => ({ ...p, close_balance: value }));
    }, [addForm.amount, addForm.open_balance, addType]);

    // -------------------------
    // UPDATE MERCHANT BALANCE
    // -------------------------
    const handleUpdateMerchat = async () => {
        const requestData = {
            "Dname": "merchant_pay",
            "Tname": "merchants",
            "Set": { "wallet_inamount": closeBalance },
            "Where": { "partnerUserId": mid },
            "Limit": "1"
        };

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };

        await updateUTIupdate(payload, token, navigate);
    };

    const handleUpdateAddMerchant = async () => {
        const requestData = {
            "Dname": "merchant_pay",
            "Tname": "merchants",
            "Set": { "wallet_inamount": addForm.close_balance },
            "Where": { "partnerUserId": addForm.numerical_id },
            "Limit": "1"
        };

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };

        await updateUTIupdate(payload, token, navigate);
    };

    // -------------------------
    // UPDATE UTR
    // -------------------------
    const validate = () => {
        let err = {};

        if (!formData.utr.trim()) {
            err.utr = "UTR is required";
        } else if (formData.utr.length < 5) {
            err.utr = "UTR must be at least 5 characters";
        } else if (formData.utr.length > 30) {
            err.utr = "UTR cannot exceed 30 characters";
        }


        if (!formData.remark.trim()) {
            err.remark = "Remarks is required";
        } else if (formData.remark.length < 5) {
            err.remark = "Remarks must be at least 5 characters";
        } else if (formData.remark.length > 250) {
            err.remark = "Remarks cannot exceed 250 characters";
        }

        // ✅ Amount validations
        if (!formData.amount) {
            err.amount = "Amount is required";
        } else if (formData.amount <= 0) {
            err.amount = "Amount must be greater than 0";
        }
        setFormDataError(err);

        return Object.keys(err).length === 0;
    };

    function getFormattedDateTime() {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        const seconds = String(now.getSeconds()).padStart(2, "0");

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }

    const formattedDate = getFormattedDateTime();



    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        const requestData = {
            "Dname": "merchant_pay",
            "Tname": "wallet_receipt",
            "Set": {
                "utr_number": formData.utr,
                "status": "1",
                "amount": formData.amount,
                "open_balance": openBalance,
                "close_balance": closeBalance,
                "remarks": formData.remark,
                "updated_at": formattedDate
            },
            "Where": { "id": id },
            "Limit": "1"
        };

        console.log(requestData)

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };

        const res = await updateUTIupdate(payload, token, navigate);

        if (res?.status === 200) {
            fetchUtrUpdate();
            fetchUtrApproced();
            handleUpdateMerchat();

            setPopup(false);
            ToastSuccess("Transaction updated successfully");
        }
    };


    const addValidate = () => {
        let err = {};

        const amount = Number(addForm.amount);
        const openBalance = Number(addForm.open_balance);

        if (!addForm.numerical_id) {
            err.numerical_id = "Merchant ID is required";
        } else if (midError) {
            err.numerical_id = midError;
        }

        // if (!addForm.inwards_id) {
        //     err.inwards_id = "UTR is required";
        // }

        // ✅ UTR VALIDATION
        if (!addForm.inwards_id.trim()) {
            err.inwards_id = "UTR is required";
        } else if (addForm.inwards_id.length < 5) {
            err.inwards_id = "UTR must be at least 5 characters";
        } else if (addForm.inwards_id.length > 30) {
            err.inwards_id = "UTR cannot exceed 30 characters";
        }


        if (!addForm.remark.trim()) {
            err.remark = "Remarks is required";
        } else if (addForm.remark.length < 5) {
            err.remark = "Remarks must be at least 5 characters";
        } else if (addForm.remark.length > 250) {
            err.remark = "Remarks cannot exceed 250 characters";
        }

        // ✅ Amount validations
        if (!addForm.amount) {
            err.amount = "Amount is required";
        } else if (amount <= 0) {
            err.amount = "Amount must be greater than 0";
        } else if (amount > openBalance) {
            err.amount = "Amount cannot be greater than Opening Balance";
        }

        setFormDataError(err);
        return Object.keys(err).length === 0;
    };


    const handleAdd = async (e) => {
        e.preventDefault();

        if (!addValidate()) return;

        const requestData =

        {
            "Dname": "merchant_pay",
            "Tname": "wallet_receipt",
            "Values": {
                "source": "1",
                "mid": addMid,
                "merchant_id": addForm.numerical_id,
                "amount": addForm.amount,
                "open_balance": addForm.open_balance,
                "close_balance": addForm.close_balance,
                "utr_number": addForm.inwards_id,
                "status": "1",
                "remarks": addForm.remark,
                "updated_at": formattedDate,
                "created_at": formattedDate,
            }
        }

        console.log(requestData)
        const payload = { data: encryptLocal(JSON.stringify(requestData)) };

        const res = await insertApi(payload, token, navigate);
        console.log(res)

        if (res?.status === 200) {
            fetchUtrUpdate();
            fetchUtrApproced();
            handleUpdateAddMerchant();
            setMidError("")
            setAddPopup(false);
            ToastSuccess("Inserted Successfully");
        }
    };

    // -------------------------
    // REJECT
    // -------------------------
    const handleReject = async (e) => {
        e.preventDefault()

        if (!rejectRemark?.trim()) {
            setRejectRemarkError("Reason is required");
            return;
        }

        if (rejectRemark.trim().length < 5) {
            setRejectRemarkError("Reason must be at least 5 characters");
            return;
        }

        if (rejectRemark.trim().length > 250) {
            setRejectRemarkError("Reason must not exceed 250 characters");
            return;
        }

        setRejectRemarkError("");

        const requestData = {
            "Dname": "merchant_pay",
            "Tname": "wallet_receipt",
            "Set": { "status": "2", "remarks": rejectRemark, "updated_at": formattedDate },
            "Where": { "id": rejectId },
            "Limit": "1"
        };
        console.log(requestData)

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };

        setRejLoader(rejectId);

        const res = await updateUTIupdate(payload, token, navigate);

        if (res?.status === 200) {
            fetchUtrUpdate();
            ToastSuccess("Transaction rejected successfully");
            setRejectRemark("")

            handleRejectPopup()
        }

        setRejLoader(null);
    };


    // -------------------------
    // CALCULATE CLOSE BALANCE
    // -------------------------
    useEffect(() => {
        const value = Number(openBalance) + Number(formData.amount || 0);
        setCloseBalance(value || 0);
    }, [formData.amount]);


    const [midError, setMidError] = useState("");

    const checkMID = async () => {

        const requestData = {
            "Dname": "merchant_pay",
            "Tname": "merchants",
            "Cname": ["partnerUserId", "wallet_inamount", "mid"],
            "Where": [
                {
                    "column": "partnerUserId",
                    "operator": "=",
                    "value": addForm.numerical_id
                }
            ],
            "Limit": "1"
        };

        console.log(requestData)

        const payload = { data: encryptLocal(JSON.stringify(requestData)) };
        console.log(payload)

        try {
            const res = await fetchUTIupdate(payload, token, navigate);
            console.log("check", res)
            const result = JSON.parse(decryptLocal(res?.data?.data));
            console.log("check", result)

            if (!result[1] || !result[1].wallet_inamount) {
                setMidError("Invalid Merchant ID");
                setAddForm(prev => ({ ...prev, open_balance: "" }));
                return;
            }

            setMidError("");

            // set the open balance
            setAddForm(prev => ({
                ...prev,
                open_balance: result[1].wallet_inamount
            }));
            setAddMid(result[1].mid)

        } finally {
        }
    };


    useEffect(() => {
        if (!addForm.numerical_id) return;

        const timer = setTimeout(() => {
            checkMID();
        }, 300);

        return () => clearTimeout(timer);
    }, [addForm.numerical_id, midError]);


    useEffect(() => {
        const openBalance = Number(addForm.open_balance || 0);
        const amount = Number(addForm.amount || 0);

        // Initially & after amount entry
        const closeBalance = openBalance - amount;

        setAddForm((prev) => ({
            ...prev,
            close_balance: closeBalance,
        }));
    }, [addForm.open_balance, addForm.amount]);




    const handleClear = () => {
        setSearchQuery("");
        fetchUtrApproced();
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
        fetchUtrApproced();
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


    const exportApprovedToExcel = () => {
        if (!approvedDataExcel || approvedDataExcel.length <= 1) {
            alert("No approved data to export");
            return;
        }

        const exportData = approvedDataExcel.slice(1).map((item, index) => ({
            "S.No": index + 1,
            "MID": item.mid || "",
            "Merchant ID": item.merchant_id || "",
            "Name": item.name || "",
            "Source": item.source === "0" ? "Inwards" : "Deduction",
            "UTR Number": item.utr_number || "",
            "Amount": item.amount || "",
            "Open Balance": item.open_balance || "",
            "Close Balance": item.close_balance || "",
            "Remark": item.remarks || "",
            "Created At": item.created_at || "",
            "Updated At": item.updated_at || ""
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);

        worksheet["!cols"] = [
            { wch: 6 },
            { wch: 10 },
            { wch: 14 },
            { wch: 14 }, 
            { wch: 14 }, 
            { wch: 18 }, 
            { wch: 14 },
            { wch: 16 },
            { wch: 16 },
            { wch: 16 }, 
            { wch: 16 },  
            { wch: 16 }   
        ];

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Approved UTRs");

        XLSX.writeFile(
            workbook,
            `Approved_UTR_List_${new Date().toISOString().slice(0, 10)}.xlsx`
        );
    };

    useEffect(() => {
        if (active === 0) fetchUtrUpdate();
        if (active === 1) fetchUtrApproced();
        if (active === 1) fetchUtrApprovedExcel();
        if (active === 2) fetchRejected();

    }, [active, currentPage, searchQuery]);

    useEffect(() => {
        if (!dateRange || (dateRange[0] && dateRange[1])) {
            fetchUtrApproced();
            fetchUtrApprovedExcel()
        }
    }, [dateRange]);

    const [viewRemark, setViewRemark] = useState("");
    const [expandedId, setExpandedId] = useState(null);

    return (
        <div>
            <span className='text-base font-semibold block'>UTR Update Lists</span>

            {/* TABS */}
            <div className='flex flex-wrap items-end gap-5 justify-between'>
                <div className='flex items-center  gap-5 mt-5'>
                    <span onClick={() => { setActive(0); resetPage(); }}
                        className={`${active === 0 ? "bg-[#0A84FF] text-white" : "shadow-lg bg-white"} grid place-content-center font-semibold text-xs sm:text-sm h-6 sm:h-10 rounded-md px-2  sm:px-4 cursor-pointer`}>
                        Pending
                    </span>

                    <span onClick={() => { setActive(1); resetPage(); }}
                        className={`${active === 1 ? "bg-[#0A84FF] text-white" : "shadow-lg bg-white"} grid place-content-center font-semibold text-xs sm:text-sm h-6 sm:h-10 rounded-md px-2  sm:px-4 cursor-pointer`}>
                        Approved
                    </span>

                    <span onClick={() => { setActive(2); resetPage(); }}
                        className={`${active === 2 ? "bg-[#0A84FF] text-white" : "shadow-lg bg-white"} grid place-content-center font-semibold text-xs sm:text-sm h-6 sm:h-10 rounded-md px-2  sm:px-4 cursor-pointer`}>
                        Rejected
                    </span>
                </div>

                <div className='flex flex-wrap ml-auto justify-end items-center gap-2'>
                    {active === 0 && (
                        <button
                            className="bg-[#0A84FF] cursor-pointer font-semibold  px-4 py-2 rounded"
                            onClick={() => openAddPopup("pending")}
                        >
                            <span className='text-sm text-white'>Deduction</span>
                        </button>
                    )}
                    {active === 1 && (
                        <div className='flex flex-wrap justify-end items-center gap-3'>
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
                            <div className="flex items-center gap-2">

                                <RangePicker
                                    value={dateRange}
                                    onChange={(dates) => {
                                        setDateRange(dates);
                                        // if (!dates) {
                                        setCurrentPage(0);
                                        // }
                                    }}
                                    format="YYYY-MM-DD"
                                    className="h-10 w-[260px] rounded-lg"
                                    popupClassName="custom-range-picker"
                                    allowClear
                                    showToday={false}
                                    separator="→"
                                    placeholder={["Start date", "End date"]}
                                    disabledDate={(current) => current && current > dayjs().endOf("day")}
                                />
                                {/* Existing search & deduction buttons */}
                            </div>
                            <div className='flex gap-3'>
                                <button
                                    onClick={exportApprovedToExcel}
                                    className="bg-green-600 text-sm font-semibold text-white px-4 py-[10px] rounded-md hover:bg-green-700"
                                >
                                    <span className='text-sm flex items-center gap-2 text-white'><FiDownload size={18} /> Excel</span>
                                </button>
                                <button
                                    className="bg-[#0A84FF] text-sm cursor-pointer font-semibold text-white px-4 py-2 rounded-md"
                                    onClick={() => openAddPopup("approved")}
                                >
                                    <span className='text-sm text-white'>Deduction</span>
                                </button>
                            </div>
                        </div>

                    )}

                    {active === 2 && (
                        <button
                            className="bg-[#0A84FF] text-sm cursor-pointer font-semibold text-white px-4 py-2 rounded"
                            onClick={() => openAddPopup("rejected")}
                        >
                            <span className='text-sm text-white'>Deduction</span>
                        </button>
                    )}



                </div>


            </div>

            {/* ================= PENDING TABLE ================= */}
            {active === 0 && (
                <div className='tableList__container'>
                    <table>
                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>MID</th>
                                <th>Merchant ID</th>
                                <th>Name</th>
                                {/* <th>Wallet In Amount</th> */}
                                <th>Created At</th>
                                <th>Action</th>
                                <th>Files</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loader ? (
                                <tr className='py-10'>
                                    <td colSpan="11" className="text-center"><LoaderWrapper isLoading={loader} /></td>
                                </tr>
                            ) : data?.length > 1 ? (
                                data.slice(1).map((item, index) => (
                                    <tr key={index}>
                                        <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                        <td>{item?.mid || "-"}</td>
                                        <td>{item?.merchant_id || "-"}</td>
                                        <td>{item?.name || "-"}</td>
                                        <td>{item?.created_at || "-"}</td>
                                        <td>
                                            <div className="flex items-center justify-center gap-2">

                                                {/* Edit Button */}

                                                <button
                                                    onClick={() => handlePopup(item)}
                                                    className="wallet-tooltip-btn"
                                                >
                                                    <BiEditAlt size={14} /> <span className="wallet-tooltip">Credit Wallet</span>
                                                </button>

                                                {/* Reject Button */}
                                                <button
                                                    onClick={() => handleRejectPopup(item)}
                                                    className="delete-tooltip-btn"
                                                >
                                                    <IoCloseSharp size={14} /> <span className="delete-tooltip">Reject</span>
                                                </button>
                                            </div>

                                        </td>
                                        <td className='flex justify-center items-center'>
                                            <button
                                                onClick={() =>
                                                    window.open(
                                                        `https://axis-prod.haodapay.com/${item?.path}`,
                                                        "_blank",
                                                        "width=500,height=500,noopener,noreferrer"
                                                    )
                                                }
                                                className="edit-tooltip-btn"
                                            >
                                                <Eye size={14} />
                                                <span className='edit-tooltip'>View</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="12" className='text-center'>No pending requests available</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* APPROVED TABLE */}
            {active === 1 && (
                <div className='tableList__container'>
                    <table>
                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>MID</th>
                                <th>Merchant ID</th>
                                <th>Source</th>
                                <th>Name</th>
                                <th>UTR</th>
                                <th>Amount</th>
                                <th>Open Balance</th>
                                <th>Close Balance</th>
                                <th>Remark</th>
                                <th>Created At</th>
                                <th>Updated At</th>
                                <th>Files</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loader ? (
                                <tr><td colSpan="11" className="text-center"><LoaderWrapper isLoading={loader} /></td></tr>
                            ) : approvedData?.length > 1 ? (
                                approvedData.slice(1).map((item, index) => (
                                    <tr key={index}>
                                        <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                        <td>{item?.mid || "-"}</td>
                                        <td>{item?.merchant_id || "-"}</td>
                                        <td>
                                            <span
                                                className={`inline-flex font-semibold items-center text-xs gap-0.5 px-1.5 py-0.5 rounded-full border ${item?.source === "0"
                                                    ? "bg-green-100 text-green-700 border-green-300"
                                                    : "bg-red-100 text-red-700 border-red-300"
                                                    }`}
                                            >
                                                {item?.source === "0" ? (
                                                    <>
                                                        <ArrowUpCircle size={14} />
                                                        Inwards
                                                    </>
                                                ) : (
                                                    <>
                                                        <ArrowDownCircle size={14} />
                                                        Deduction
                                                    </>
                                                )}
                                            </span>
                                        </td>
                                        <td>{item?.name || "-"}</td>
                                        <td>{item?.utr_number || "-"}</td>
                                        <td>
                                            <span>
                                                {item?.amount ? `₹ ${item.amount}` : "-"}
                                            </span>
                                        </td>
                                        <td>
                                            <span>
                                                {item?.open_balance ? `₹ ${item.open_balance}` : "-"}
                                            </span>
                                        </td>
                                        <td>
                                            <span>
                                                {item?.close_balance ? `₹ ${item.close_balance}` : "-"}
                                            </span>
                                        </td>


                                        <td className="max-w-[280px] w-[280px] align-top">
                                            <div className="text-sm text-gray-700 leading-relaxed relative">

                                                {expandedId === item.id ? (
                                                    <>
                                                        <p className="break-words whitespace-pre-wrap pr-6">
                                                            {item?.remarks || "-"}
                                                        </p>

                                                        <button
                                                            onClick={() => setExpandedId(null)}
                                                            className="absolute cursor-pointer bottom-0 right-0 text-gray-500 hover:text-blue-600"
                                                            title="Collapse"
                                                        >
                                                            <ChevronUp size={16} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <p className="truncate overflow-hidden whitespace-nowrap pr-6">
                                                            {item?.remarks || "-"}
                                                        </p>

                                                        {item?.remarks && item.remarks.length > 35 && (
                                                            <button
                                                                onClick={() => setExpandedId(item.id)}
                                                                className="absolute cursor-pointer top-1/2 right-0 -translate-y-1/2 "
                                                                title="Expand"
                                                            >
                                                                <span className='text-gray-500  hover:text-blue-600 block'><ChevronDown size={16} /></span>
                                                            </button>
                                                        )}
                                                    </>
                                                )}

                                            </div>
                                        </td>


                                        <td>{item?.created_at || "-"}</td>
                                        <td>{item?.updated_at || "-"}</td>
                                        <td className='flex justify-center items-center'>
                                            <button
                                                onClick={() =>
                                                    window.open(
                                                        `https://axis-prod.haodapay.com/${item?.path}`,
                                                        "_blank",
                                                        "width=500,height=500,noopener,noreferrer"
                                                    )
                                                }
                                                className="edit-tooltip-btn"
                                            >
                                                <Eye size={14} />
                                                <span className='edit-tooltip'>View</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="11" className='text-center'>No approved data available</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* REJECTED TABLE */}
            {active === 2 && (
                <div className='tableList__container'>
                    <table>
                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>MID</th>
                                <th>Merchant ID</th>
                                <th>Name</th>
                                <th>Wallet Amount</th>
                                <th>Rejected Reason</th>
                                <th>Created At</th>
                                <th>Rejected At</th>
                                <th>Files</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loader ? (
                                <tr><td colSpan="11" className="text-center"><LoaderWrapper isLoading={loader} /></td></tr>
                            ) : rejectedData?.length > 1 ? (
                                rejectedData.slice(1).map((item, index) => (
                                    <tr key={index}>
                                        <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                        <td>{item?.mid || "-"}</td>
                                        <td>{item?.merchant_id || "-"}</td>
                                        <td>{item?.name || "-"}</td>
                                        <td>
                                            {item?.wallet_inamount ? (
                                                <span
                                                    className="inline-flex items-center px-2 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md shadow-sm"
                                                >
                                                    ₹ {item.wallet_inamount}
                                                </span>
                                            ) : (
                                                <span
                                                    className=" inline-flex items-center px-2 py-1 text-xs font-medium text-gray-500 bg-gray-100 border border-gray-200 rounded-md"
                                                >
                                                    -
                                                </span>
                                            )}
                                        </td>

                                        <td className="max-w-[280px] w-[280px] align-top">
                                            <div className="text-sm text-gray-700 leading-relaxed relative">

                                                {expandedId === item.id ? (
                                                    <>
                                                        <p className="break-words whitespace-pre-wrap pr-6">
                                                            {item?.remarks || "-"}
                                                        </p>

                                                        <button
                                                            onClick={() => setExpandedId(null)}
                                                            className="absolute cursor-pointer bottom-0 right-0 text-gray-500 hover:text-blue-600"
                                                            title="Collapse"
                                                        >
                                                            <ChevronUp size={16} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <p className="truncate overflow-hidden whitespace-nowrap pr-6">
                                                            {item?.remarks || "-"}
                                                        </p>

                                                        {item?.remarks && item.remarks.length > 35 && (
                                                            <button
                                                                onClick={() => setExpandedId(item.id)}
                                                                className="absolute cursor-pointer top-1/2 right-0 -translate-y-1/2 "
                                                                title="Expand"
                                                            >
                                                                <span className='text-gray-500  hover:text-blue-600 block'><ChevronDown size={16} /></span>
                                                            </button>
                                                        )}
                                                    </>
                                                )}

                                            </div>
                                        </td>
                                        <td>{item?.created_at || "-"}</td>
                                        <td>{item?.updated_at || "-"}</td>
                                        <td className='flex justify-center items-center'>
                                            <button
                                                onClick={() =>
                                                    window.open(
                                                        `https://axis-prod.haodapay.com/${item?.path}`,
                                                        "_blank",
                                                        "width=500,height=500,noopener,noreferrer"
                                                    )
                                                }
                                                className="edit-tooltip-btn"
                                            >
                                                <Eye size={14} />
                                                <span className='edit-tooltip'>View</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="11" className='text-center'>No rejected data available</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* PAGINATION */}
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

            {/* POPUP */}
            <div className={`addBene__container ${popup ? "addBene__open" : ""} flex justify-center`}>
                <div className='addBene__form px-5 flex flex-col relative'>

                    {/* Header */}
                    <div className="flex items-center justify-between w-full border-b py-4">
                        <span className="add__departName text-xl font-semibold">Credit wallet</span>
                        <button
                            className="close__container grid place-content-center ml-auto cursor-pointer"
                            onClick={() => setPopup(false)}>
                            <IoClose className="close__icon text-2xl" />
                        </button>
                    </div>

                    {/* Form */}
                    <form className='flex flex-col gap-y-5 h-full pb-5' onSubmit={handleUpdate}>

                        <div className='flex flex-col grow-1 gap-3 overflow-y-auto pt-5 pr-3'>

                            <div>
                                <span className='text-base font-medium block mb-2'>UTR Number</span>
                                <input
                                    type="text"
                                    name='utr'
                                    value={formData.utr}
                                    onChange={handleInput}
                                    className='border-none outline-none h-10 rounded-lg bg-gray-100 px-4 placeholder:text-sm placeholder:text-gray-300 placeholder:font-medium w-full'
                                    placeholder='Enter UTR Number'
                                />
                                {formDataError?.utr && <span className='error__msg'>{formDataError?.utr}</span>}
                            </div>

                            <div>
                                <span className='text-base font-medium block mb-2'>Amount</span>
                                <input
                                    type="text"
                                    name='amount'
                                    value={formData.amount}
                                    onChange={handleInput}
                                    className='border-none outline-none h-10 rounded-lg bg-gray-100 px-4 placeholder:text-sm placeholder:text-gray-300 placeholder:font-medium w-full'
                                    placeholder='Enter Amount'
                                />
                                {formDataError?.amount && <span className='error__msg'>{formDataError?.amount}</span>}
                            </div>

                            <div>
                                <span className='text-base font-medium block mb-2'>Opening Balance</span>
                                <input
                                    type="text"
                                    value={openBalance}
                                    disabled
                                    className='border-none outline-none h-10 rounded-lg bg-gray-100 px-4 placeholder:text-sm placeholder:text-gray-300 placeholder:font-medium w-full'
                                    placeholder='Enter Open Balance'
                                />
                            </div>

                            <div>
                                <span className='text-base font-medium block mb-2'>Closing Balance</span>
                                <input
                                    type="text"
                                    value={closeBalance}
                                    disabled
                                    className='border-none outline-none h-10 rounded-lg bg-gray-100 px-4 placeholder:text-sm placeholder:text-gray-300 placeholder:font-medium w-full'
                                    placeholder='Close Balance'
                                />
                            </div>

                            <div>
                                <span className='text-base font-medium block mb-2'>Remarks</span>
                                <textarea
                                    name='remark'
                                    value={formData.remark}
                                    onChange={handleInput}
                                    className='border-none outline-none h-30 rounded-lg w-full p-4 bg-gray-100 placeholder:text-sm placeholder:text-gray-300'
                                    placeholder='Enter Remarks'>
                                </textarea>
                                {formDataError?.remark && <span className='error__msg'>{formDataError?.remark}</span>}
                            </div>

                        </div>

                        {/* Submit Button */}
                        <div className='mb-auto'>
                            <button
                                type='submit'
                                className='h-12 bg-[#0A84FF] mb-4 w-full rounded-lg text-white font-medium border-non outline-none cursor-pointer'>
                                <span className='text-white'>Submit</span>
                            </button>
                        </div>
                    </form>

                </div>
            </div>


            {/* ADD POPUP */}
            <div className={`addBene__container ${addPopup ? "addBene__open" : ""} flex justify-center`}>
                <div className='addBene__form px-5 flex flex-col relative'>

                    <div className="flex items-center justify-between w-full border-b py-4">
                        <span className="add__departName  text-xl font-semibold">Deduction</span>

                        <button
                            className="close__container grid place-content-center ml-auto cursor-pointer"
                            onClick={openAddPopup}>
                            <IoClose className="close__icon text-2xl" />
                        </button>
                    </div>
                    <form onSubmit={handleAdd} className='flex flex-col gap-y-5 h-full pb-5'>
                        <div className='flex flex-col gap-y-5 h-full pb-5'>
                            <div className='flex flex-col grow-1 gap-3 overflow-y-auto pt-5 pr-3'>
                                {/* Amount */}
                                <div>
                                    <span className='text-base font-medium block mb-2'>Merchant Id</span>
                                    <input
                                        type="text"
                                        name='numerical_id'
                                        value={addForm.numerical_id}
                                        onChange={handleAddPopupInput}
                                        className='border-none outline-none h-10 rounded-lg bg-gray-100 px-4 placeholder:text-sm placeholder:text-gray-300 placeholder:font-medium w-full'
                                        placeholder='Enter Merchant Id'
                                    />
                                    {formDataError.numerical_id ? (
                                        <span className="text-red-500 block text-xs mt-1">{formDataError.numerical_id}</span>
                                    ) : midError ? (
                                        <span className="text-red-500 text-xs mt-1">{midError}</span>
                                    ) : null}

                                </div>

                                <div>
                                    <span className='text-base font-medium block mb-2'>UTR</span>
                                    <input
                                        type="text"
                                        name='inwards_id'
                                        value={addForm.inwards_id}
                                        onChange={handleAddPopupInput}
                                        className='border-none outline-none h-10 rounded-lg bg-gray-100 px-4 placeholder:text-sm placeholder:text-gray-300 placeholder:font-medium w-full'
                                        placeholder='Enter UTR'
                                    />
                                    {formDataError.inwards_id && (
                                        <span className="text-red-500 block text-xs mt-1">{formDataError.inwards_id}</span>
                                    )}
                                </div>

                                <div>
                                    <span className='text-base font-medium block mb-2'>Amount</span>
                                    <input
                                        type="text"
                                        name='amount'
                                        value={addForm.amount}
                                        onChange={handleAddPopupInput}
                                        className='border-none outline-none h-10 rounded-lg bg-gray-100 px-4 placeholder:text-sm placeholder:text-gray-300 placeholder:font-medium w-full'
                                        placeholder='Enter Amount'
                                    />
                                    {formDataError.amount && (
                                        <span className="text-red-500 text-xs block mt-1">{formDataError.amount}</span>
                                    )}

                                </div>

                                {/* Open Balance */}
                                <div>
                                    <span className='text-base font-medium block mb-2'>Opening Balance</span>
                                    <input
                                        type="text"
                                        value={addForm.open_balance}
                                        onChange={handleAddPopupInput}
                                        className='border-none outline-none h-10 rounded-lg bg-gray-100 px-4 placeholder:text-sm placeholder:text-gray-300 placeholder:font-medium w-full'
                                    />
                                </div>

                                {/* Close Balance (Auto) */}
                                <div>
                                    <span className='text-base font-medium block mb-2'>Closing Balance</span>
                                    <input
                                        type="text"
                                        value={addForm.close_balance}
                                        disabled
                                        className='border-none outline-none h-10 rounded-lg bg-gray-100 px-4 placeholder:text-sm placeholder:text-gray-300 placeholder:font-medium w-full'
                                    />
                                </div>

                                {/* Remark */}
                                <div>
                                    <span className='text-base font-medium block mb-2'>Remarks</span>
                                    <textarea
                                        value={addForm.remark}
                                        name='remark'
                                        onChange={handleAddPopupInput}
                                        className='border-none outline-none h-30 rounded-lg w-full p-4 bg-gray-100 placeholder:text-sm placeholder:text-gray-300'
                                        placeholder='Enter Remarks'
                                    ></textarea>
                                    {formDataError.remark && (
                                        <span className="text-red-500 block text-xs mt-1">{formDataError.remark}</span>
                                    )}

                                </div>
                            </div>

                            {/* Submit */}
                            <div className='mb-auto'>
                                <button
                                    type='submit'
                                    className='h-12 bg-[#0A84FF] mb-4 w-full rounded-lg text-white font-medium border-non outline-none cursor-pointer'>
                                    <span className='text-white'>Submit</span>
                                </button>
                            </div>

                        </div>
                    </form>
                </div>
            </div>


            <div className={`user__popupContainer flex justify-center ${rejectPopup ? "open" : ""} `}>
                <div className='user__popup bg-[#fff] px-5 py-7'>
                    <div className='flex items-center'>
                        <span className='add__departName block'>Rejected Reason</span>
                        <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handleRejectPopup}>
                            <span> <IoCloseSharp className='close__icon' /> </span>
                        </div>
                    </div>
                    <form className='grid grid-cols-1 gap-x-3 gap-y-5 mt-10' onSubmit={handleReject} autoComplete='off'>
                        <div>
                            <span className='input__label mb-2 block'>Reason</span>

                            <textarea

                                className='border-none outline-none h-30 rounded-lg w-full p-4 bg-gray-100 placeholder:text-sm placeholder:text-gray-300'
                                placeholder='Enter Reason'
                                name='rejectRemark'
                                value={rejectRemark}
                                onChange={(e) => {
                                    setRejectRemark(e.target.value);
                                    if (rejectRemarkError) setRejectRemarkError("");
                                }}
                            />

                            {rejectRemarkError && (
                                <p className="text-red-500 text-sm mt-1">{rejectRemarkError}</p>
                            )}
                        </div>

                        <div className='grid place-content-center col-span-2'>
                            <button className='popup__btn' type='submit'>Submit</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default UTRList;
