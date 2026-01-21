import React, { useEffect, useRef, useState } from 'react';
import "../../style/style.css";
import "../../style/popup.css";
import "../../style/account.css";
import "../../style/sales.css";
import "../style/createPass.css"

import { MdCurrencyRupee, MdKeyboardArrowDown, MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from "react-icons/md";
import { FaSortAmountUp } from "react-icons/fa";
import { TbCalendarMonth } from "react-icons/tb";
import { CgCalendarToday } from "react-icons/cg";
import { IoCloseSharp } from "react-icons/io5";
import { FaArrowUpRightDots } from "react-icons/fa6";
import { FiSearch } from 'react-icons/fi';
import { AiOutlineClose } from 'react-icons/ai';
import dayjs from 'dayjs';


import { useNavigate, Link } from 'react-router-dom';
import Select from 'react-select';
import { useDispatch, useSelector } from 'react-redux';
import ReactPaginate from 'react-paginate';
import { fetchDashboardLeads, managerAddLeads, managerLeadsStatusUpdate, SalesExecutiveList, userManageUserList } from '../../utilities/axios';

import { DashboardListData, ExecutiveListData, ManagerListData } from '../sales/SalesSlice';
import { AxiosError } from '../../utilities/SessionExpiry';
import { gettelemetry } from '../../utilities/Api.config';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { userListSuccess } from '../usermanagement/UserSlice';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';


// Utilities

// Constants
const statusOptions = [
    { value: "1", label: "Follow" },
    { value: "2", label: "Completed" },
    { value: "3", label: "In Progress" }
];
const itemsPerPage = 10;

const indianStates = [
    { label: 'Andhra Pradesh', value: 'Andhra Pradesh' },
    { label: 'Arunachal Pradesh', value: 'Arunachal Pradesh' },
    { label: 'Assam', value: 'Assam' },
    { label: 'Bihar', value: 'Bihar' },
    { label: 'Chhattisgarh', value: 'Chhattisgarh' },
    { label: 'Goa', value: 'Goa' },
    { label: 'Gujarat', value: 'Gujarat' },
    { label: 'Haryana', value: 'Haryana' },
    { label: 'Himachal Pradesh', value: 'Himachal Pradesh' },
    { label: 'Jharkhand', value: 'Jharkhand' },
    { label: 'Karnataka', value: 'Karnataka' },
    { label: 'Kerala', value: 'Kerala' },
    { label: 'Madhya Pradesh', value: 'Madhya Pradesh' },
    { label: 'Maharashtra', value: 'Maharashtra' },
    { label: 'Manipur', value: 'Manipur' },
    { label: 'Meghalaya', value: 'Meghalaya' },
    { label: 'Mizoram', value: 'Mizoram' },
    { label: 'Nagaland', value: 'Nagaland' },
    { label: 'Odisha', value: 'Odisha' },
    { label: 'Punjab', value: 'Punjab' },
    { label: 'Rajasthan', value: 'Rajasthan' },
    { label: 'Sikkim', value: 'Sikkim' },
    { label: 'Tamil Nadu', value: 'Tamil Nadu' },
    { label: 'Telangana', value: 'Telangana' },
    { label: 'Tripura', value: 'Tripura' },
    { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
    { label: 'Uttarakhand', value: 'Uttarakhand' },
    { label: 'West Bengal', value: 'West Bengal' },
    // Union Territories
    { label: 'Andaman and Nicobar Islands', value: 'Andaman and Nicobar Islands' },
    { label: 'Chandigarh', value: 'Chandigarh' },
    { label: 'Dadra and Nagar Haveli and Daman and Diu', value: 'Dadra and Nagar Haveli and Daman and Diu' },
    { label: 'Delhi', value: 'Delhi' },
    { label: 'Jammu and Kashmir', value: 'Jammu and Kashmir' },
    { label: 'Ladakh', value: 'Ladakh' },
    { label: 'Lakshadweep', value: 'Lakshadweep' },
    { label: 'Puducherry', value: 'Puducherry' },
];


const Executive = () => {
    const token = useSelector((state) => state.login?.login?.token);
    const leads = useSelector((state) => state.user?.userList);
    const dashboardList = useSelector((state) => state.sales?.dashboardList);
    const ManagerList = useSelector((state) => state.sales?.managerList);
    const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // States
    const [popup, setPopup] = useState(false);
    const [formData, setFormData] = useState({
        username: '', email: '', phone: '', assignedBy: null, status: null, state: null
    });
    const [formErrors, setFormErrors] = useState({});
    const [followPopup, setFollowPopup] = useState(false);
    const [comPopup, setComPopup] = useState(false);
    const [selectedLeadId, setSelectedLeadId] = useState(null);
    const [selectedStatusValue, setSelectedStatusValue] = useState(null);
    const [remarks, setRemarks] = useState("");
    const [followDate, setFollowDate] = useState(null);
    const [selectedManagers, setSelectedManagers] = useState({});
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [managerOpenId, setManagerOpenId] = useState(null);
    const [statusOpenId, setStatusOpenId] = useState(null);
    const [loader, setLoader] = useState(false);
    const [rowStatus, setRowStatus] = useState(false);

    const handlePopup = () => {
        setPopup(!popup);
    };

    const handleFollow = () => {
        setFollowPopup(true);
        setComPopup(false);
    };

    const handleCom = () => {
        setComPopup(true);
        setFollowPopup(false);
    };

    const accountManagerOptions = useSelector((state) =>
        state.user?.userList?.map((item) => ({
            label: item.first_name,
            value: item.id,
        })) || []
    );

    const fetchSalesExecutiveList = async () => {
        const params = {
            page: currentPage,
            size: itemsPerPage,
            Search: String(searchQuery) || "",
        };

        const queryString = new URLSearchParams(params).toString();
        const url = `?${queryString}`;

        try {
            setLoader(true);
            const response = await SalesExecutiveList(url, token, navigate);
            const decryptData = decryptLocal(response?.data?.data);
            const userData = JSON.parse(decryptData);

            const total = parseInt(response?.data?.totalElements) || 0;
            setTotalPages(Math.ceil(total / itemsPerPage));
            dispatch(ExecutiveListData(userData));
        } catch (error) {
            AxiosError(navigate, error);
        } finally {
            setLoader(false);
        }
    };

    const fetchManagerLeadList = async () => {
        try {
            setLoader(true);
            const telemetryObj = await gettelemetry();

            const params = {
                page: currentPage,
                size: itemsPerPage,
                search: String(searchQuery || ""),
            };
            const queryString = new URLSearchParams(params).toString();
            const encryptedData = encryptLocal(JSON.stringify({ telemetry: telemetryObj }));
            const bodyData = { data: encryptedData };

            const response = await fetchDashboardLeads(`?${queryString}`, token, navigate, bodyData);
            const decrypted = decryptLocal(response?.data?.data);
            const userData = JSON.parse(decrypted);

            const total = parseInt(response?.data?.totalElements) || 0;
            setTotalPages(Math.ceil(total / itemsPerPage));
            dispatch(ManagerListData(userData));
            dispatch(DashboardListData(response?.data?.Dashboard));
        } catch (err) {
            AxiosError(navigate, err);
        } finally {
            setLoader(false);
        }
    };

    // Update Manager
    const updateManager = async (e, id, value, remarksText) => {
        if (e) e.preventDefault();
        const data = {
            id: id,
            status: parseInt(value),
            type: 2,
            remarks: remarksText,
        };

        try {
            const encryptedData = encryptLocal(JSON.stringify(data));
            const payload = { data: encryptedData };
            const res = await managerLeadsStatusUpdate(payload, token, navigate);
            const decryptData = decryptLocal(res?.data?.data);
            const userData = JSON.parse(decryptData);

            if (userData?.status === "200") {
                setFollowPopup(false);
                setComPopup(false);
                setRemarks("");
                setFollowDate(null);
                ToastSuccess(userData?.Msg);
            } else {
                ToastError(userData?.data?.Err);
            }
        } catch (err) {
            ToastError("Failed to update status");
        }
    };

    const handleSelect = (label, value, id) => {
        setSelectedLeadId(id);
        setSelectedStatusValue(value);

        if (label === "Follow") {
            setFollowPopup(true);
            setComPopup(false);
        } else if (label === "Completed") {
            setComPopup(true);
            setFollowPopup(false);
        } else {
            setFollowPopup(false);
            setComPopup(false);
            updateManager(null, id, value, "");
        }
    };

    const handleSelect1 = (id, value) => {
        setSelectedManagers((prevState) => ({
            ...prevState,
            [id]: value,
        }));
    };

    const handleFollowSubmit = (e) => {
        updateManager(e, selectedLeadId, "1", remarks);
    };

    const handleCompletedSubmit = (e) => {
        updateManager(e, selectedLeadId, "2", remarks);
    };

    const handleSelectManager = (leadId, selectedOption) => {
        setSelectedManagers((prev) => ({
            ...prev,
            [leadId]: selectedOption,
        }));
    };

    // useEffect(() => {
    //   const fetchLeadsDetails = async () => {
    //     try {
    //       const telemetryObj = await gettelemetry();
    //       const queryParams = {
    //         // userid: userId,
    //       };
    //       console.log("Query Params:", queryParams);

    //       const queryString = new URLSearchParams(queryParams).toString();
    //       const url = `?${queryString}`;

    //       console.log("Final URL:", url);
    //       const data = { telemetry: telemetryObj };

    //       const encryptedData = encyrpt(JSON.stringify(data));
    //       const bodyData = { data: encryptedData };
    //       const response = await LeadsDetails(url, token, navigate);
    //       console.log("API Raw Response:", response?.Dashboard);

    //       const decrypted = decrypt(response?.data?.data);
    //       const result = JSON.parse(decrypted);

    //       console.log("Current Leads:", result);
    //     } catch (error) {
    //       ToastError("Something went wrong");
    //       console.error("LeadsDetails error:", error);
    //     }
    //   };

    //   fetchLeadsDetails();
    // }, [ token, navigate]);

    const handleClear = () => {
        setSearchQuery("")
    };
    const assignRole = async (e) => {
        e.preventDefault();
        let errors = {};

        const nameRegex = /^[A-Za-z ]{3,25}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^\d{10}$/;

        // Validation
        if (!formData.username?.trim()) {
            errors.username = "User Name is required";
        } else if (!nameRegex.test(formData.username.trim())) {
            errors.username = "Only letters allowed (3–25 chars)";
        }

        if (!formData.email?.trim()) {
            errors.email = "Email is required";
        } else if (!emailRegex.test(formData.email.trim())) {
            errors.email = "Enter a valid email";
        }

        if (!formData.phone?.trim()) {
            errors.phone = "Phone Number is required";
        } else if (!phoneRegex.test(formData.phone.trim())) {
            errors.phone = "Enter a valid 10-digit number";
        }

        if (!formData.status?.value) {
            errors.status = "Product is required";
        }

        if (!formData.state?.value) {
            errors.state = "State is required";
        }

        if (!formData.assignedBy?.value) {
            errors.assignedBy = "Executive is required";
        }

        setFormErrors(errors);
        if (Object.keys(errors).length > 0) return;

        // Data to submit
        const data = {
            name: formData.username,
            email: formData.email,
            Mobile: formData.phone,
            product: formData.status?.value || "",
            type: 2,
            state: formData.state?.value || "",
            assignedby: formData.assignedBy?.value || "",
        };

        try {
            const res = await managerAddLeads(data, token, navigate);
            const decrypted = decryptLocal(res?.data?.data);
            const result = JSON.parse(decrypted);

            if (result?.status === "200") {
                ToastSuccess(result?.Msg);
                setPopup(false);
                setFormData({
                    username: '',
                    email: '',
                    phone: '',
                    assignedBy: null,
                    status: null,
                    state: null,
                });
                setFormErrors({});
                await fetchManagerLeadList();
            } else {
                ToastError(result?.data?.Err || "Failed to add lead.");
            }
        } catch (err) {
            console.error(err);
            ToastError("Something went wrong.");
        }
    };



    const fetchExecutiveList = async () => {
        const telemetryObj = await gettelemetry();
        const params = {
            page: currentPage,
            size: 100,
            Search: String(searchQuery) || "",
            // status: 1
        };

        const queryString = new URLSearchParams(params).toString();
        const url = `?${queryString}`;
        console.log("new url", url);

        try {
            setLoader(true);
            const data = { telemetry: telemetryObj };

            const encryptedData = encryptLocal(JSON.stringify(data));
            const bodyData = { data: encryptedData };

            const response = await SalesExecutiveList(url, token, navigate);
            console.log("response", response)
            let decryptData = decryptLocal(response?.data?.data);
            console.log("decrypt", decryptData)
            const userData = JSON.parse(decryptData);
            console.log("userdata", userData)
            const total = parseInt(response?.data?.totalElements) || 0;

            setTotalPages(Math.ceil(total / itemsPerPage));
            dispatch(ExecutiveListData(userData));
        } catch (error) {
            AxiosError(navigate, error);
        }
        finally {
            setLoader(false);
        }
    };

    const customSelectStyles = {
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
    };

    useEffect(() => {
        if (token) {
            fetchManagerLeadList();
        }
    }, [token, searchQuery, currentPage]);

    useEffect(() => {
        if (token) {
            fetchSalesExecutiveList();
        }
    }, [token, searchQuery, currentPage]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (managerOpenId !== null) {
                const ref = assignDropdownRefs.current[managerOpenId];
                if (ref && !ref.contains(event.target)) {
                    setManagerOpenId(null);
                }
            }

            if (statusOpenId !== null) {
                const ref = statusDropdownRefs.current[statusOpenId];
                if (ref && !ref.contains(event.target)) {
                    setStatusOpenId(null);
                }
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [managerOpenId, statusOpenId]);

    const assignDropdownRefs = useRef({});
    const statusDropdownRefs = useRef({});

    const fetchUsersList = async () => {
        const telemetryObj = await gettelemetry();

        try {
            setLoader(true);

            const params = {
                dept_id: "6",
            };

            const queryString = new URLSearchParams(
                Object.entries(params).reduce((acc, [key, val]) => {
                    acc[key] = String(val);
                    return acc;
                }, {})
            ).toString();

            const url = `?${queryString}`;
            console.log("Query Params:", params);

            const encryptedData = encryptLocal(
                JSON.stringify({
                    telemetry: telemetryObj,
                    filters: {

                    }
                })
            );
            const bodyData = { data: encryptedData };

            const response = await userManageUserList(url, token, navigate, bodyData);
            const decryptData = decryptLocal(response?.data?.data);
            const userData = JSON.parse(decryptData);

            console.log("userData", userData);
            dispatch(userListSuccess(userData?.data));
        } catch (error) {
            AxiosError(navigate, error);
        } finally {
            setLoader(false);
        }
    };

    useEffect(() => {
        fetchUsersList()
    }, [])

    const handleSubmit = async (id) => {
        const selectedManager = selectedManagers && selectedManagers[id];
        if (!selectedManager) {
            return;
        }

        const selectedOption = accountManagerOptions?.find(
            (item) => item?.value === selectedManager
        );

        const data = {
            id: id,
            Ma_id: selectedOption?.value,
        };

        console.log(data)
        const encryptedData = encryptLocal(JSON.stringify(data));
        const payload = { data: encryptedData };

        try {
            const res = await managerUpdateManager(payload, token, navigate);
            const decryptData = decryptLocal(res?.data?.data);
            const userData = JSON.parse(decryptData);
            console.log(userData)

            if (userData?.status === "200") {
                await fetchManagerLeadList({ token });
                ToastSuccess(userData?.Msg);
            } else {
                ToastError(userData?.data?.Err || "Something went wrong");
            }
        } catch (err) {
            console.error("Error updating lead manager:", err);
            ToastError("An unexpected error occurred.");
        }
    };

    return (
        <div>
            <div className='flex'>
                {permission?.some((mod) => mod.module_id === 32 &&
                    mod.permissions?.some((perm) => perm.permission_id === 126)) && (
                        <button className='add__btn px-4 py-2 ml-auto cursor-pointer' onClick={handlePopup}>
                            Add Lead
                        </button>)}
            </div>

            {permission?.some((mod) => mod.module_id === 32 &&
                mod.permissions?.some((perm) => perm.permission_id === 125)) && (
                    <div className='grid grid-cols-4 mt-10 gap-5'>
                        {[
                            {
                                title: "Last Month Lead",
                                icon: <FaSortAmountUp />,
                                to: "/sales/last-month-lead",
                                total_leads: dashboardList?.total_leads,
                                converted_leads: dashboardList?.converted_leads,
                            },
                            {
                                title: "This Month Lead",
                                icon: <TbCalendarMonth />,
                                to: "/sales/this-month-lead",
                                total_leads: dashboardList?.month_total_leads,
                                converted_leads: dashboardList?.month_converted_leads,
                            },
                            {
                                title: "Today Lead",
                                icon: <CgCalendarToday />,
                                to: "/sales/today-lead",
                                total_leads: dashboardList?.today_total_leads,
                                converted_leads: dashboardList?.today_converted_leads,
                            },
                            {
                                title: "Today Followup",
                                icon: <FaArrowUpRightDots />,
                                to: "/sales/total-followup",
                                total_leads: dashboardList?.today_followup_leads,
                                converted_leads: dashboardList?.today_followup_converted_leads,
                            },
                        ].map((card, i) => (
                            <Link to={card.to} key={i}>
                                <div className='payinList__container px-6 py-8'>
                                    <div className='flex items-center justify-between'>
                                        <span className='payinTotal__title'>{card.title}</span>
                                        <span className='text-2xl text-[#0A84FF]'>{card.icon}</span>
                                    </div>
                                    <div className='mt-5 flex flex-col gap-5'>
                                        <div className='flex items-center justify-between'>
                                            <span className='text-md font-medium'>Total Lead</span>
                                            <span className='text-xl font-medium'>{card.total_leads}</span>
                                        </div>
                                        <div className='flex items-center justify-between'>
                                            <span className='text-md font-medium'>Converted Lead</span>
                                            <span className='text-xl font-medium'>{card.converted_leads}</span>
                                        </div>
                                    </div>

                                </div>
                            </Link>
                        ))}
                    </div>)}
            <div className='tableList__container'>
                <div className='flex justify-end p-5'>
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
                <table>
                    <thead>
                        <tr>
                            <th>S.No</th>
                            <th>User Name</th>
                            <th>Email</th>
                            <th>Mobile Number</th>
                            <th>Assign</th>
                            <th>Status</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loader ? (
                            <tr className="py-10">
                                <td colSpan="11" className="text-center">
                                    <LoaderWrapper isLoading={loader} />
                                </td>
                            </tr>
                        ) : ManagerList?.length > 0 ? (
                            ManagerList.map((item, index) => {
                                const assignedById = item?.assignedBy?.id;
                                const selectedAccountManager = accountManagerOptions.find(
                                    (option) => option.value === assignedById
                                );

                                return (
                                    <tr key={item?.id}>
                                        <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                        <td>{item?.name}</td>
                                        <td>{item?.email}</td>
                                        <td>{item?.mobile || "-"}</td>

                                        {/* Report Manager Dropdown */}
                                        <td>
                                            {permission?.some(
                                                (mod) =>
                                                    mod.module_id === 32 &&
                                                    mod.permissions?.some(
                                                        (perm) => perm.permission_id === 127
                                                    )
                                            ) && (
                                                    <div className="flex flex-col gap-2 items-center justify-center">
                                                        <div
                                                            ref={(el) => {
                                                                if (el)
                                                                    assignDropdownRefs.current[
                                                                        item.id
                                                                    ] = el;
                                                            }}
                                                            className="relative w-56"
                                                        >
                                                            <div
                                                                className="cursor-pointer flex justify-between items-center px-4 py-2 border border-[#afadad] rounded bg-white shadow-sm"
                                                                onClick={() =>
                                                                    setManagerOpenId(
                                                                        managerOpenId === item.id
                                                                            ? null
                                                                            : item.id
                                                                    )
                                                                }
                                                            >
                                                                <span className="text-sm text-gray-700">
                                                                    {accountManagerOptions.find(
                                                                        (opt) =>
                                                                            opt.value ===
                                                                            selectedManagers?.[item.id]
                                                                    )?.label ||
                                                                        item?.assignedBy?.name ||
                                                                        "Select Report Manager"}
                                                                </span>
                                                                <MdKeyboardArrowDown
                                                                    className={`text-xl transition-transform ${managerOpenId === item.id
                                                                            ? "rotate-180"
                                                                            : ""
                                                                        }`}
                                                                />
                                                            </div>

                                                            {managerOpenId === item.id && (
                                                                <div className="absolute top-full mt-1 w-full bg-white border border-[#afadad] rounded shadow-lg z-50 max-h-60 overflow-y-auto">
                                                                    {accountManagerOptions.map(
                                                                        (opt) => (
                                                                            <div
                                                                                key={opt.value}
                                                                                className={`px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 ${selectedManagers?.[
                                                                                        item.id
                                                                                    ] === opt.value
                                                                                        ? "bg-gray-100 font-medium"
                                                                                        : ""
                                                                                    }`}
                                                                                onClick={() => {
                                                                                    setSelectedManagers(
                                                                                        (prev) => ({
                                                                                            ...prev,
                                                                                            [item.id]:
                                                                                                opt.value,
                                                                                        })
                                                                                    );
                                                                                    setManagerOpenId(
                                                                                        null
                                                                                    );
                                                                                }}
                                                                            >
                                                                                {opt.label}
                                                                            </div>
                                                                        )
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <button
                                                            className="ml-3 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
                                                            onClick={() => handleSubmit(item.id)}
                                                        >
                                                            Assign
                                                        </button>
                                                    </div>
                                                )}
                                        </td>

                                        {/* Status Dropdown */}
                                        <td>
                                            {permission?.some(
                                                (mod) =>
                                                    mod.module_id === 32 &&
                                                    mod.permissions?.some(
                                                        (perm) => perm.permission_id === 127
                                                    )
                                            ) && (
                                                    <div className="flex items-center justify-center">
                                                        <div
                                                            ref={(el) => {
                                                                if (el)
                                                                    statusDropdownRefs.current[item.id] =
                                                                        el;
                                                            }}
                                                            className="relative"
                                                        >
                                                            <div
                                                                className="cursor-pointer status__sales flex justify-between items-center px-4"
                                                                onClick={() =>
                                                                    setStatusOpenId(
                                                                        statusOpenId === item.id
                                                                            ? null
                                                                            : item.id
                                                                    )
                                                                }
                                                            >
                                                                <span className="text-sm">
                                                                    {rowStatus[item.id] ||
                                                                        (item?.status === 1
                                                                            ? "Follow"
                                                                            : item?.status === 2
                                                                                ? "Completed"
                                                                                : item?.status === 3
                                                                                    ? "In Progress"
                                                                                    : "Select Status")}
                                                                </span>
                                                                <MdKeyboardArrowDown
                                                                    className={`transition-transform ${statusOpenId === item.id
                                                                            ? "rotate-180"
                                                                            : ""
                                                                        }`}
                                                                />
                                                            </div>

                                                            {statusOpenId === item.id && (
                                                                <div className="absolute top-10 w-full status__salesCon bg-white shadow-md z-50">
                                                                    {statusOptions.map((opt, i) => (
                                                                        <div
                                                                            key={i}
                                                                            className="p-2 text-sm cursor-pointer hover:bg-gray-100"
                                                                            onClick={() =>
                                                                                handleSelect(
                                                                                    opt.label,
                                                                                    opt.value,
                                                                                    item.id
                                                                                )
                                                                            }
                                                                        >
                                                                            {opt.label}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                        </td>

                                        <td>
                                            {dayjs(item?.assignedBy?.createdAt).format(
                                                "YYYY-MM-DD HH:mm:ss"
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="10" className="text-center py-4 text-white">
                                    No Data
                                </td>
                            </tr>
                        )}
                    </tbody>


                </table>
            </div>

            {/* Add Lead Popup */}
            <div className={`popup__container ${popup ? "open" : ""} flex overflow-auto justify-center`}>
                <div className='popup__content w-3/5 lg:w-2/4 px-5 py-7 relative z-10 overflow-visible'>
                    <div className='flex items-center'>
                        <span className='add__departName block'>Add Lead</span>
                        <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
                            <IoCloseSharp className='close__icon' />
                        </div>
                    </div>

                    <form className='flex flex-col gap-y-3 mt-10' onSubmit={assignRole}>
                        {/* User Name */}
                        <div>
                            <span className='input__label mb-2 block'>User Name</span>
                            <input
                                className='popup__input px-4'
                                placeholder='Enter User Name'
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            />
                            {formErrors.username && <p className="text-red-500 font-semibold text-xs mt-1">{formErrors.username}</p>}
                        </div>

                        {/* Email */}
                        <div>
                            <span className='input__label mb-2 block'>Email</span>
                            <input
                                className='popup__input px-4'
                                placeholder='Enter Email'
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                            {formErrors.email && <p className="text-red-500 font-semibold text-xs mt-1">{formErrors.email}</p>}
                        </div>

                        {/* Phone Number */}
                        <div>
                            <span className='input__label mb-2 block'>Phone Number</span>
                            <input
                                className='popup__input px-4'
                                placeholder='Enter Phone Number'
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            />
                            {formErrors.phone && <p className="text-red-500 font-semibold text-xs mt-1">{formErrors.phone}</p>}
                        </div>

                        {/* Product Dropdown */}
                        <div>
                            <span className='input__label mb-2 block'>Product</span>
                            <Select
                                placeholder="Select Product"
                                options={[
                                    { label: 'Werkrb', value: 'Werkrb' },
                                    { label: '7Stone', value: '7Stone' },
                                    { label: 'Payin', value: 'Payin' },
                                    { label: 'Payout', value: 'Payout' },
                                ]}
                                value={formData.status}
                                onChange={(selected) => setFormData({ ...formData, status: selected })}
                                menuPortalTarget={document.body}
                                styles={customSelectStyles}
                            />
                            {formErrors.status && <p className="text-red-500 font-semibold text-xs mt-1">{formErrors.status}</p>}
                        </div>

                        {/* State Dropdown */}
                        <div>
                            <span className='input__label mb-2 block'>State</span>
                            <Select
                                placeholder="Select State"
                                options={indianStates}
                                className='h-[45px] text-sm'
                                value={formData.state}
                                onChange={(selected) => setFormData({ ...formData, state: selected[0] })}
                                menuPortalTarget={document.body}
                                styles={customSelectStyles}
                            />
                            {formErrors.state && <p className="text-red-500 font-semibold text-xs mt-1">{formErrors.state}</p>}
                        </div>

                        {/* Assign Manager Dropdown */}
                        <div>
                            <span className='input__label mb-2 block'>Assign Manager</span>
                            <Select
                                placeholder="Select Executive"
                                className='text-[#000]'
                                options={leads.map(lead => ({
                                    label: lead.first_name,
                                    value: lead.id
                                }))}
                                value={formData.assignedBy}
                                onChange={(selected) => setFormData({ ...formData, assignedBy: selected })}
                                menuPortalTarget={document.body}
                                styles={customSelectStyles}
                            />
                            {formErrors.assignedBy && <p className="text-red-500 font-semibold text-xs mt-1">{formErrors.assignedBy}</p>}
                        </div>

                        {/* Submit Button */}
                        <div className='mt-10'>
                            <button type="submit" className='submit__btn w-full h-12'>Submit</button>
                        </div>
                    </form>
                </div>
            </div>

            <div className={`popup__container ${followPopup ? "open" : ""} flex justify-center`}>
                <div className="popup__content w-3/5 lg:w-1/3 px-5 py-7">
                    <div className="flex items-center">
                        <span className="add__departName block">Follow-up Details</span>
                        <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={handleFollow}>
                            <IoCloseSharp className="close__icon" />
                        </div>
                    </div>

                    <form className="mt-8" onSubmit={handleFollowSubmit}>
                        <div className="mt-4">
                            <span className="input__label mb-2 block">Reason</span>
                            <textarea
                                placeholder="Enter Reason"
                                className="w-full h-40 text-sm outline-none border text-[#000] p-4"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                required
                            />
                        </div>

                        <button className="mt-8 assign__btn w-full h-12" type="submit">
                            Submit
                        </button>
                    </form>
                </div>
            </div>

            <div className={`popup__container ${comPopup ? "open" : ""} flex justify-center`}>
                <div className="popup__content w-3/5 lg:w-1/3 px-5 py-7">
                    <div className="flex items-center">
                        <span className="add__departName block">Completed Details</span>
                        <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={handleCom}>
                            <span><IoCloseSharp className="close__icon" /></span>
                        </div>
                    </div>
                    <form className='mt-8' onSubmit={handleCompletedSubmit}>
                        <div className='mt-4'>
                            <span className="input__label mb-2 block">Reason</span>
                            <textarea
                                placeholder='Enter Reason'
                                className="w-full h-40 text-sm outline-none border text-[#000] p-4"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                required
                            />
                        </div>
                        <button className='mt-8 assign__btn w-full h-12' type="submit">Submit</button>
                    </form>
                </div>
            </div>
            <div className='flex justify-center mt-5'>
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
                />
            </div>

        </div>
    );
};

export default Executive;
