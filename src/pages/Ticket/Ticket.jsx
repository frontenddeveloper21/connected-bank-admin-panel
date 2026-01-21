import React, { useEffect, useRef, useState } from 'react'

// React Icon
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import { BiPhoneCall } from "react-icons/bi";
import { GoDotFill } from "react-icons/go";
import { IoCloseSharp } from "react-icons/io5";
import { MdKeyboardArrowDown, MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from "react-icons/md";
import { HiOutlineMail } from "react-icons/hi";

// Select library
import Select from 'react-select';

// Antd
import { DatePicker, Switch } from 'antd'
import { useDispatch, useSelector } from 'react-redux';
import { data, useNavigate } from 'react-router-dom';
import "../style/createPass.css"
import dayjs from 'dayjs';
import { FiSearch } from 'react-icons/fi';
import ReactPaginate from 'react-paginate';
import { fetchSalesLeadsList, supportAddTickets, supportReportManagerStatusUpdate, SupportTicketAssignedUpdate, supportTicketList, SupportTicketStatusUpdate, supportUserList, userManageUserList } from '../../utilities/axios';
import { ticketListSuccess, usersListSuccess } from '../Support/SupportSlice';
import { AxiosError } from '../../utilities/SessionExpiry';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { userListSuccess } from '../usermanagement/UserSlice';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import { gettelemetry } from '../../utilities/Api.config';
import LoaderWrapper from '../../component/loader/LoaderWrapper';

const departmentOptions = [
    { value: 1, label: "Issue 1" },
    { value: 2, label: "Issue 2" },
    { value: 3, label: "Issue 3" },
    { value: 4, label: "Issue 4" },
    { value: 5, label: "Issue 5" },
    { value: 6, label: "Issue 6" },
    { value: 7, label: "Issue 7" },
    { value: 8, label: "Issue 8" },
];

const sourceOptions = [
    { value: 1, label: "Call" },
    { value: 2, label: "Message" },
    { value: 3, label: "Email" }
];

const priorityOptions = [
    { value: 1, label: "High" },
    { value: 2, label: "Medium" },
    { value: 3, label: "Low" }
];

const mainOptions = [
    { value: 1, label: "Open" },
    { value: 2, label: "Reopen" },
    { value: 3, label: "Close" }
];

const statusOptions = [
    { value: "1", label: "Open" },
    { value: "2", label: "Reopen" },
    { value: "3", label: "Close" }
];

const Ticket = () => {
    const [popup, setPopup] = useState(false);
    const [comPopup, setComPopup] = useState(false);
    const [reopenPopup, setReopenPopup] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [followPopup, setFollowPopup] = useState(false);
    const [userType, setUserType] = useState("new"); // "new" or "existing"
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [loader, setLoader] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [rowStatus, setRowStatus] = useState({});
    const [statusOpenId, setStatusOpenId] = useState(null);
    const [managerOpenId, setManagerOpenId] = useState(null);
    const [selectedManagers, setSelectedManagers] = useState();
    const [mainSelection, setMainSelection] = useState(null);
    const [remarks, setRemarks] = useState("");
    const itemsPerPage = 10;
    const itemsPerPage1 = 100;
    const token = useSelector((state) => state.login?.login?.token);
    const TicketList = useSelector((state) => state.support?.ticketListing);
    const userList = useSelector((state) => state.user?.userList);
    const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
    const [selectedRole, setSelectedRole] = useState(null);
    const [issues, setIssues] = useState();
    const [priority, setPriority] = useState();
    const [source, setSource] = useState();
    const statusDropdownRef = useRef(null);
    const managerDropdownRef = useRef(null);

    const [selectedLeadId, setSelectedLeadId] = useState(null);
    const [selectedStatusValue, setSelectedStatusValue] = useState(null);
    const [error, setError] = useState({
        username: '',
        email: '',
        phone: '',
        mid: "",
        subject: "",
        assignedTo: "",
        source: "",
        issues: "",
        priority: ""
    })

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        phone: '',
        mid: "",
        subject: "",
        assignedTo: "",
        status: null
    });

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                statusDropdownRef.current &&
                !statusDropdownRef.current.contains(event.target)
            ) {
                setStatusOpenId(null);
            }

            if (
                managerDropdownRef.current &&
                !managerDropdownRef.current.contains(event.target)
            ) {
                setManagerOpenId(null);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);


    const handleFollow = () => {
        setFollowPopup(!followPopup);
    };

    const accountManagerOptions = useSelector((state) =>
        state.user?.userList?.map((item) => ({
            label: item.first_name,
            value: item.id,
        })) || []
    );

    const leadsAddList = useSelector((state) => state.sales?.salesList);

    const handleCom = () => {
        setComPopup(!comPopup);
    };

    const handleReopen = () => {
        setReopenPopup(!reopenPopup);
    };


    const handleFollo = () => {
        setFollowPopup(!followPopup);
    };

    const [isOpen, setIsOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState("Select Status");
    const options = ["Follow", "Completed", "In progress"];

    // const handleSelect = (status) => {
    //   setSelectedStatus(status);
    //   setIsOpen(false);

    //   if (status === "Follow") {
    //     setFollowPopup(true);
    //     setComPopup(false);
    //   } else if (status === "Completed") {
    //     setComPopup(true);
    //     setFollowPopup(false);
    //   } else {
    //     setFollowPopup(false);
    //     setComPopup(false);
    //   }
    // };

    const handlePopup = () => {
        setPopup(!popup);
    };

    const fetchSupportTicketList = async () => {
        const telemetryObj = await gettelemetry();
        const params = {
            page: currentPage,
            size: itemsPerPage,
            search: String(searchQuery),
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

            const encryptedData = encryptLocal(JSON.stringify(data));
            const bodyData = { data: encryptedData };
            const response = await supportTicketList(url, token, navigate, bodyData);
            const decryptData = decryptLocal(response?.data?.data);
            const userData = JSON.parse(decryptData);
            console.log("User data:", userData);
            const total = parseInt(userData?.totalCount) || 0;
            setTotalPages(Math.ceil(total / itemsPerPage));
            dispatch(ticketListSuccess(userData?.data));
        } catch (error) {
            AxiosError(navigate, error);
        } finally {
            setLoader(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchSupportTicketList();
        }
    }, [token, currentPage, searchQuery, mainSelection]);

    const assignRole = async (e) => {
        e.preventDefault();
        const { username, email, phone, mid, subject, assignedTo } = formData;

        const newErrors = {};
        if (!mid || !/^[a-zA-Z0-9]{3,25}$/.test(mid)) {
            newErrors.mid = "MID must be 3-25 characters long and contain only letters and numbers";
        }
        if (!username || !/^[a-zA-Z]{3,25}$/.test(username)) {
            newErrors.username = "Username must be 3-25 letters only";
        }
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            newErrors.email = "Enter a valid email address";
        }
        if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
            newErrors.phone = "Enter a valid 10-digit mobile number starting with 6-9";
        }
        if (!issues) {
            newErrors.issues = "Please select an issue";
        }
        if (!priority) {
            newErrors.priority = "Please select a priority";
        }
        if (!source) {
            newErrors.source = "Please select a source";
        }
        if (!assignedTo) {
            newErrors.assignedTo = "Please assign to a user";
        }
        if (!subject || subject.trim().length < 5) {
            newErrors.subject = "Subject must be at least 5 characters long";
        }

        if (Object.keys(newErrors).length > 0) {
            setError(newErrors);
            return;
        }

        const data = {
            cus_id: parseInt(mid),
            email,
            mobile: phone,
            name: username,
            subject,
            typeofissue: issues?.value,
            priority: priority?.value,
            source: source?.value,
            assign_to: assignedTo?.value,
        };

        const encryptedData = encryptLocal(JSON.stringify(data));
        const payload = { data: encryptedData };

        try {
            const res = await supportAddTickets(payload, token, navigate);
            const decrypted = decryptLocal(res?.data?.data);
            const result = JSON.parse(decrypted);

            if (result?.status === "200") {
                setPopup(false);
                await fetchSupportTicketList({ token });
                ToastSuccess(result?.Msg);
                setFormData({
                    username: '',
                    email: '',
                    phone: '',
                    mid: "",
                    subject: "",
                    assignedTo: null,
                    status: null,
                });
                setIssues(null);
                setPriority(null);
                setSource(null);
            } else {
                ToastError(result?.data?.Err);
            }
        } catch (err) {
            ToastError("Something went wrong");
            console.error(err);
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!selectedRole) newErrors.selectedRole = "Please select a user.";
        if (!formData.phone) newErrors.phone = "Mobile number is required.";
        else if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = "Enter a valid 10-digit mobile number.";

        if (!issues) newErrors.issues = "Please select an issue.";
        if (!priority) newErrors.priority = "Please select a priority.";
        if (!source) newErrors.source = "Please select a source.";
        if (!formData.assignedTo) newErrors.assignedTo = "Please assign to someone.";
        if (!formData.subject || formData.subject.length < 3) newErrors.subject = "Subject must be at least 3 characters.";

        setError(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const assignRole1 = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        const { phone, subject, assignedTo } = formData;
        const { name: username, email, id: userId } = selectedRole || {};

        const data = {
            cus_id: userId,
            email,
            mobile: phone,
            name: username,
            subject,
            typeofissue: issues?.value,
            priority: priority?.value,
            source: source?.value,
            assign_to: assignedTo?.value,
        };

        const encryptedData = encryptLocal(JSON.stringify(data));
        const payload = { data: encryptedData };

        try {
            const res = await supportAddTickets(payload, token, navigate);
            const decrypted = decryptLocal(res?.data?.data);
            const result = JSON.parse(decrypted);

            if (result?.status === "200") {
                setPopup(false);
                await fetchSupportTicketList({ token });
                ToastSuccess(result?.Msg);
                setFormData({
                    username: '',
                    email: '',
                    phone: '',
                    mid: '',
                    subject: '',
                    assignedTo: null,
                });
                setSelectedRole(null);
                setIssues(null);
                setPriority(null);
                setSource(null);
                setError({});
            } else {
                ToastError(result?.data?.Err);
            }
        } catch (err) {
            ToastError("Something went wrong");
            console.error(err);
        }
    };

    console.log(data)

    const fetchSupportUsersList = async () => {
        const telemetryObj = await gettelemetry();
        const params = {
            page: currentPage,
            size: itemsPerPage1,
        };

        console.log("params before stringify", params);

        const queryString = new URLSearchParams(params).toString();
        const url = `?${queryString}`;
        console.log("Final URL:", url);

        try {
            setLoader(true);

            const data = { telemetry: telemetryObj };

            const encryptedData = encryptLocal(JSON.stringify(data));
            const bodyData = { data: encryptedData };

            const response = await supportUserList(url, token, navigate, bodyData);
            const decryptData = decryptLocal(response?.data?.data);
            const userData = JSON.parse(decryptData);
            console.log("User data:", userData);
            dispatch(usersListSuccess(userData?.data));
        } catch (error) {
            AxiosError(navigate, error);
        } finally {
            setLoader(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchSupportUsersList();
        }
    }, [token, currentPage, searchQuery]);

    const assignManager = async (id, role) => {
        const data = {
            id,
            role,
            remarks: "testing",
        };

        const encryptedData = encryptLocal(JSON.stringify(data));
        const payload = { data: encryptedData };

        try {
            const res = await supportReportManagerStatusUpdate(payload, token, navigate);
            const decrypted = decryptLocal(res?.data?.data);
            const result = JSON.parse(decrypted);

            if (result?.status === "200") {
                setPopup(false);
                await fetchSalesExecutiveList({ token });
                ToastSuccess(result?.Msg);
            } else {
                ToastError(result?.data?.Err);
            }
        } catch (err) {
            ToastError("Something went wrong");
            console.error(err);
        }
    };

    const handleSelectManager = (label, value, id) => {
        setRowStatus((prev) => ({ ...prev, [id]: label }));
        setStatusOpenId(null);
        assignRole(id, value);
    };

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
            assign_to: selectedOption?.value,
            remarks: "testing"
        };

        console.log(data);

        const encryptedData = encryptLocal(JSON.stringify(data));
        const payload = { data: encryptedData };

        try {
            const res = await SupportTicketAssignedUpdate(payload, token, navigate);
            const decryptData = decryptLocal(res?.data?.data);
            const userData = JSON.parse(decryptData);
            console.log(userData);

            if (userData?.status === "200") {
                await fetchSupportTicketList({ token });
                ToastSuccess(userData?.Msg);
            } else {
                ToastError(userData?.data?.Err || "Something went wrong");
            }
        } catch (err) {
            console.error("Error updating lead manager:", err);
            ToastError("An unexpected error occurred.");
        }
    };

    const fetchAccountManagerOptions = async ({ token }) => {
        try {
            const response = await fetchSalesLeadsList(token, navigate);
            let decryptData = decrypt(response?.data);
            const userData = JSON.parse(decryptData);
            console.log(userData);
            dispatch(salesListData(userData));
        } catch (error) {
            AxiosError(navigate, error);
        }
    };

    useEffect(() => {
        if (token) {
            fetchAccountManagerOptions({ token });
        }
    }, [token]);

    const handleSelect = (label, value, id) => {
        setRowStatus((prev) => ({ ...prev, [id]: label }));
        setStatusOpenId(null);
        setSelectedLeadId(id);
        setSelectedStatusValue(value);

        if (label === "Open") {
            setFollowPopup(true);
            setComPopup(false);
            setReopenPopup(false);
        } else if (label === "Close") {
            setComPopup(true);
            setFollowPopup(false);
            setReopenPopup(false);
        } else {
            setFollowPopup(false);
            setComPopup(false);
            setReopenPopup(true);
        }
    };

    const handleReopenSubmit = (e) => {
        updateManager(e, selectedLeadId, "2", remarks);
    };

    const handleFollowSubmit = (e) => {
        updateManager(e, selectedLeadId, "1", remarks);
    };

    const handleCloseSubmit = (e) => {
        updateManager(e, selectedLeadId, "3", remarks);
    };

    const updateManager = async (e, id, value, remarksText) => {
        e.preventDefault();

        const data = {
            id: id,
            status: parseInt(value),
            remarks: remarksText,
        };

        console.log("Submitting updateManager with data:", data);

        const encryptedData = encryptLocal(JSON.stringify(data));
        const payload = { data: encryptedData };

        try {
            const res = await SupportTicketStatusUpdate(payload, token, navigate);
            const decryptData = decryptLocal(res?.data?.data);
            const userData = JSON.parse(decryptData);

            if (userData?.status === "200") {
                setFollowPopup(false);
                setComPopup(false);
                setReopenPopup(false)
                await fetchSupportTicketList({ token });
                ToastSuccess(userData?.Msg);
                setRemarks(""); // reset
                setFollowDate(null);
            } else {
                ToastError(userData?.data?.Err);
            }
        } catch (err) {
        }
    };

    const fetchUsersList = async () => {
        const telemetryObj = await gettelemetry();

        try {
            setLoader(true);

            const params = {
                dept_id: "13",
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

    return (
        <div>
            <style>
                {`
          /* Placeholder color */
          .custom-date .ant-picker-input > input::placeholder {
            color: #9ca3af !important; /* Tailwind gray-400 */
          }

          /* Border color */
          .custom-date {
            border: 1px solid #9ca3af !important; /* gray-400 */
            border-radius: 0.375rem; /* Tailwind's rounded-md */
          }

          /* Override AntD's default focus/hover styles */
          .custom-date.ant-picker-focused,
          .custom-date:hover {
            border-color: #9ca3af !important;
            box-shadow: none !important;
          }
        `}
            </style>
            <div className='flex justify-between'>
                <div className='flex items-center gap-3'>
                    {permission?.some((mod) => mod.module_id === 63 &&
                        mod.permissions?.some((perm) => perm.permission_id === 250)) && (
                            <button className='add__btn px-4 py-2 ml-auto cursor-pointer' onClick={handlePopup}>
                                Add Ticket
                            </button>)}
                    <Select
                        options={mainOptions}
                        value={mainSelection}
                        onChange={(selected) => setMainSelection(selected[0])}
                        placeholder="Choose Status"
                    />
                </div>

                <div className="search__container flex items-center px-4">
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        type="search"
                        placeholder="Search here..."
                    />
                    <button onClick={fetchSupportTicketList} style={{ color: "#0A84FF" }}>
                        <FiSearch />
                    </button>
                </div>
            </div>

            <div className='tableList__container'>
                <table>
                    <thead>
                        <tr>
                            <th>S.No</th>
                            <th>Customer ID</th>
                            <th>Date</th>
                            <th>User Name</th>
                            <th>Email</th>
                            <th>Phone Number</th>
                            {/* <th>Connect</th> */}
                            <th>Source</th>
                            {/* <th>Status</th> */}
                            <th>Reason</th>
                            <th>Priority</th>
                            <th>Status</th>
                            <th>Assign Manager</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loader ? (
                            <tr className='py-10'>
                                <td colSpan="11" className="text-center">
                                    <LoaderWrapper isLoading={loader} />
                                </td>
                            </tr>
                        ) : TicketList?.length > 0 ? TicketList.map((item, index) => (
                            <tr key={item?.id}>
                                <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                <td>{item?.mid}</td>
                                <td>{dayjs(item?.created_at).format('YYYY-MM-DD HH:mm:ss')}</td>
                                <td>{item?.name}</td>
                                <td>{item?.email}</td>
                                <td>{item?.mobile}</td>
                                {/* <td className='flex place-content-center gap-x-3'>
            <span className='grid place-content-center BiPhoneCall__sales'><BiPhoneCall /></span>
            <span className='grid place-content-center IoChatboxEllipsesOutline__sales'><IoChatboxEllipsesOutline /></span>
            <span className='grid place-content-center HiOutlineMail__sales'><HiOutlineMail /></span>
          </td> */}
                                <td>
                                    {item?.source === 1 && <span>Call</span>}
                                    {item?.source === 2 && <span>Message</span>}
                                    {item?.source === 3 && <span>Email</span>}
                                </td>

                                <td>{item?.subject}</td>
                                <td>
                                    {item?.priority === 1 && <span className='text-green-700 font-semibold'>High</span>}
                                    {item?.priority === 2 && <span className='text-amber-600 font-semibold'>Medium</span>}
                                    {item?.priority === 3 && <span className='text-red-600 font-semibold'>Low</span>}
                                </td>
                                <td>
                                    {permission?.some((mod) => mod.module_id === 63 &&
                                        mod.permissions?.some((perm) => perm.permission_id === 251)) && (
                                            <div className='flex items-center justify-center'>

                                                <div ref={statusDropdownRef} className='relative'>
                                                    <div
                                                        className="cursor-pointer status__sales flex justify-between items-center px-4"
                                                        onClick={() => setStatusOpenId(statusOpenId === item.id ? null : item.id)}
                                                    >
                                                        <span className='text-sm'>
                                                            {rowStatus[item.id] || (
                                                                item?.status === 1 ? 'Open' :
                                                                    item?.status === 2 ? 'Reopen' :
                                                                        item?.status === 3 ? 'Close' :
                                                                            'Select Status'
                                                            )}
                                                        </span>
                                                        <MdKeyboardArrowDown className={`transition-transform ${statusOpenId === item.id ? 'rotate-180' : ''}`} />
                                                    </div>
                                                    {statusOpenId === item.id && (
                                                        <div className="absolute top-10 w-full status__salesCon bg-white shadow-md z-50">
                                                            {statusOptions.map((opt, i) => (
                                                                <div
                                                                    key={i}
                                                                    className="p-2 text-sm cursor-pointer hover:bg-gray-100"
                                                                    onClick={() => handleSelect(opt.label, opt.value, item.id)}
                                                                >
                                                                    {opt.label}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>)}
                                </td>
                                <td>
                                    <div className="flex flex-col gap-2 items-center justify-center">
                                        <div ref={managerDropdownRef} className="relative w-56">
                                            <div
                                                className="cursor-pointer flex justify-between items-center px-4 py-2 border border-[#afadad] rounded bg-white shadow-sm"
                                                onClick={() =>
                                                    setManagerOpenId(managerOpenId === item.id ? null : item.id)
                                                }
                                            >
                                                <span className="text-sm text-gray-700">
                                                    {accountManagerOptions.find(opt => opt.value === selectedManagers?.[item.id])
                                                        ?.label ||
                                                        userList?.find(u => u.id === parseInt(item?.assign_to))?.name ||
                                                        'Select Report Manager'}
                                                </span>
                                                <MdKeyboardArrowDown
                                                    className={`text-xl transition-transform ${managerOpenId === item.id ? "rotate-180" : ""
                                                        }`}
                                                />
                                            </div>
                                            {managerOpenId === item.id && (
                                                <div className="absolute top-full mt-1 w-full bg-white border border-[#afadad] rounded shadow-lg z-50 max-h-60 overflow-y-auto">
                                                    {accountManagerOptions.map((opt) => (
                                                        <div
                                                            key={opt.value}
                                                            className={`px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 ${selectedManagers?.[item.id] === opt.value ? "bg-gray-100 font-medium" : ""
                                                                }`}
                                                            onClick={() => {
                                                                setSelectedManagers((prev) => ({
                                                                    ...prev,
                                                                    [item.id]: opt.value,
                                                                }));
                                                                setManagerOpenId(null);
                                                            }}
                                                        >
                                                            {opt.label}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {/* Show "Assign" button only if a manager is selected for this row */}
                                        {/* {selectedManagers?.[item.id] && ( */}
                                        {permission?.some((mod) => mod.module_id === 63 &&
                                            mod.permissions?.some((perm) => perm.permission_id === 251)) && (
                                                <button
                                                    className="ml-3 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
                                                    onClick={() => handleSubmit(item.id)}
                                                >
                                                    Assign
                                                </button>)}
                                        {/* )} */}
                                    </div>
                                </td>

                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="10" className='text-center py-4 text-white'>No Data</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>


            {/* Follow up Popup */}
            <div className={`popup__container ${followPopup ? "open" : ""} flex justify-center`}>
                <div className="popup__content w-3/5 lg:w-1/3 px-5 py-7">
                    <div className="flex items-center">
                        <span className="add__departName block">Open Details</span>
                        <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={handleFollo}>
                            <span>
                                <IoCloseSharp className="close__icon" />
                            </span>
                        </div>
                    </div>
                    <form onSubmit={handleFollowSubmit} className='mt-8'>
                        <div className='mt-4'>
                            <span className="input__label mb-2 block">Reason</span>
                            <textarea
                                placeholder="Enter Reason"
                                className="w-full h-40 text-sm outline-none border text-[#000] p-4"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className='mt-8 assign__btn w-full h-12'>Submit</button>
                    </form>
                </div>
            </div>

            <div className={`popup__container ${reopenPopup ? "open" : ""} flex justify-center`}>
                <div className="popup__content w-3/5 lg:w-1/3 px-5 py-7">
                    <div className="flex items-center">
                        <span className="add__departName block">Reopen Details</span>
                        <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={handleReopen}>
                            <span>
                                <IoCloseSharp className="close__icon" />
                            </span>
                        </div>
                    </div>
                    <form onSubmit={handleReopenSubmit} className='mt-8'>
                        <div className='mt-4'>
                            <span className="input__label mb-2 block">Reason</span>
                            <textarea
                                placeholder="Enter Reason"
                                className="w-full h-40 text-sm outline-none border text-[#000] p-4"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className='mt-8 assign__btn w-full h-12'>Submit</button>
                    </form>
                </div>
            </div>

            {/* Completed up Popup */}
            <div className={`popup__container ${comPopup ? "open" : ""} flex justify-center`}>
                <div className="popup__content w-3/5 lg:w-1/3 px-5 py-7">
                    <div className="flex items-center">
                        <span className="add__departName block">Close Details</span>
                        <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={handleCom}>
                            <span>
                                <IoCloseSharp className="close__icon" />
                            </span>
                        </div>
                    </div>
                    <form onSubmit={handleCloseSubmit} className='mt-8'>
                        <div className='mt-4'>
                            <span className="input__label mb-2 block">Reason</span>
                            <textarea
                                placeholder="Enter Reason"
                                className="w-full h-40 text-sm outline-none border text-[#000] p-4"
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className='mt-8 assign__btn w-full h-12'>Submit</button>
                    </form>
                </div>
            </div>

            {/* Add Users Popup */}
            <div className={`popup__container ${popup ? "open" : ""} flex justify-center`}>
                <div className='popup__content w-3/5 lg:w-2/3 px-5 py-7'>
                    <div className='flex items-center'>
                        <span className='add__departName block'>Add Users</span>
                        <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
                            <span><IoCloseSharp className='close__icon' /></span>
                        </div>
                    </div>

                    <div className='py-6 flex gap-10'>
                        <label className="flex items-center gap-2">
                            <input
                                type="radio"
                                name="userType"
                                value="new"
                                checked={userType === "new"}
                                onChange={(e) => setUserType(e.target.value)}
                            />
                            <span>New User</span>
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="radio"
                                name="userType"
                                value="existing"
                                checked={userType === "existing"}
                                onChange={(e) => setUserType(e.target.value)}
                            />
                            <span>Existing User</span>
                        </label>
                    </div>

                    {userType === "new" ? (
                        <form onSubmit={assignRole}>
                            <div className='grid grid-cols-2 gap-3'>
                                <div>
                                    <span className='input__label mb-2 block'>Merchant ID</span>
                                    <input
                                        className='popup__input px-4'
                                        placeholder='Enter MID'
                                        value={formData.mid}
                                        onChange={(e) => setFormData({ ...formData, mid: e.target.value })}
                                    />
                                    {error.mid && <p className="text-red-600 text-sm mt-1">{error.mid}</p>}
                                </div>
                                <div>
                                    <span className='input__label mb-2 block'>User Name</span>
                                    <input
                                        className='popup__input px-4'
                                        placeholder='Enter User Name'
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    />
                                    {error.username && <p className="text-red-600 text-sm mt-1">{error.username}</p>}
                                </div>
                                <div>
                                    <span className='input__label mb-2 block'>Email</span>
                                    <input
                                        className='popup__input px-4'
                                        placeholder='Enter Email'
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                    {error.email && <p className="text-red-600 text-sm mt-1">{error.email}</p>}
                                </div>
                                <div>
                                    <span className='input__label pb-2 block'>Mobile Number</span>
                                    <input
                                        type="text"
                                        id="mobile"
                                        name="mobile"
                                        value={formData.mobile}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="popup__input px-4"
                                        placeholder="Enter mobile number"
                                    />
                                    {error.phone && <p className="text-red-600 text-sm mt-1">{error.phone}</p>}
                                </div>
                                <div>
                                    <span className='input__label block'>Select Issue</span>
                                    <Select
                                        styles={{
                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            menu: (base) => ({ ...base, zIndex: 9999 })
                                        }}
                                        className="select__option mt-3"
                                        options={departmentOptions}
                                        placeholder="Select Issue"
                                        onChange={(selected) => setIssues(selected[0])}
                                    />
                                    {error.issues && <p className="text-red-600 text-sm mt-1">{error.issues}</p>}
                                </div>
                                <div>
                                    <span className='input__label block'>Priority</span>
                                    <Select
                                        styles={{
                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            menu: (base) => ({ ...base, zIndex: 9999 })
                                        }}
                                        className="select__option mt-3"
                                        options={priorityOptions}
                                        placeholder="Select Priority"
                                        onChange={(selected) => setPriority(selected[0])}
                                    />
                                    {error.priority && <p className="text-red-600 text-sm mt-1">{error.priority}</p>}
                                </div>
                                <div>
                                    <span className='input__label block'>Source</span>
                                    <Select
                                        styles={{
                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            menu: (base) => ({ ...base, zIndex: 9999 })
                                        }}
                                        className="select__option mt-3"
                                        options={sourceOptions}
                                        placeholder="Select Source"
                                        onChange={(selected) => setSource(selected[0])}
                                    />
                                    {error.source && <p className="text-red-600 text-sm mt-1">{error.source}</p>}
                                </div>
                                <div>
                                    <span className='input__label mb-2 block'>Assign To</span>
                                    <Select
                                        styles={{
                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            menu: (base) => ({ ...base, zIndex: 9999 })
                                        }}
                                        placeholder="Select Role"
                                        options={userList.map(lead => ({
                                            label: lead.first_name,
                                            value: lead.id
                                        }))}
                                        value={formData.assignedTo}
                                        onChange={(selected) => setFormData({ ...formData, assignedTo: selected[0] })}
                                    />
                                    {error.assignedTo && <p className="text-red-600 text-sm mt-1">{error.assignedTo}</p>}
                                </div>
                                <div>
                                    <span className='input__label pb-2 block'>Subject</span>
                                    <textarea
                                        type="textarea"
                                        id="subject"
                                        name="subject"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="text__area p-2"
                                        placeholder="Subject"
                                    />
                                    {error.subject && <p className="text-red-600 text-sm mt-1">{error.subject}</p>}
                                </div>
                            </div>
                            <div className='mt-10'>
                                <button type="submit" className='submit__btn w-full h-12'>Submit</button>
                            </div>
                        </form>
                    ) : (
                        <form className='flex flex-col gap-y-3' onSubmit={assignRole1}>
                            <div className='grid grid-cols-2 gap-3'>
                                <div>
                                    <span className='input__label block'>Select User</span>
                                    <Select
                                        styles={{
                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            menu: (base) => ({ ...base, zIndex: 9999 })
                                        }}
                                        className="h-[48px] mt-2 "
                                        options={leadsAddList.map((item) => ({
                                            value: item.id,
                                            label: `${item.name} / ${item.email}`,
                                            name: item.name,
                                            email: item.email,
                                            id: item.id
                                        }))}
                                        placeholder="Select a User"
                                        onChange={(selected) => setSelectedRole(selected[0])}
                                    />
                                    {error.selectedRole && <p className="text-red-600 text-sm mt-1">{error.selectedRole}</p>}
                                </div>
                                <div>
                                    <span className='input__label pb-2 block'>Mobile Number</span>
                                    <input
                                        type="text"
                                        id="mobile"
                                        name="mobile"
                                        value={formData.mobile}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="popup__input px-4"
                                        placeholder="Enter mobile number"
                                    />
                                    {error.phone && <p className="text-red-600 text-sm mt-1">{error.phone}</p>}
                                </div>
                                <div>
                                    <span className='input__label block'>Select Issues</span>
                                    <Select
                                        styles={{
                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            menu: (base) => ({ ...base, zIndex: 9999 })
                                        }}
                                        className="h-[48px] mt-2"
                                        options={departmentOptions}
                                        placeholder="Select Issue"
                                        onChange={(selected) => setIssues(selected[0])}
                                    />
                                    {error.issues && <p className="text-red-600 text-sm mt-1">{error.issues}</p>}
                                </div>
                                <div>
                                    <span className='input__label block'>Priority</span>
                                    <Select
                                        styles={{
                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            menu: (base) => ({ ...base, zIndex: 9999 })
                                        }}
                                        className="h-[48px] mt-2 "
                                        options={priorityOptions}
                                        placeholder="Select Priority"
                                        onChange={(selected) => setPriority(selected[0])}
                                    />
                                    {error.priority && <p className="text-red-600 text-sm mt-1">{error.priority}</p>}
                                </div>
                                <div>
                                    <span className='input__label block'>Source</span>
                                    <Select
                                        styles={{
                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            menu: (base) => ({ ...base, zIndex: 9999 })
                                        }}
                                        className="h-[48px] mt-2 "
                                        options={sourceOptions}
                                        placeholder="Select Source"
                                        onChange={(selected) => setSource(selected[0])}
                                    />
                                    {error.source && <p className="text-red-600 text-sm mt-1">{error.source}</p>}
                                </div>
                                <div>
                                    <span className='input__label mb-2 block'>Assign To</span>
                                    <Select
                                        styles={{
                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            menu: (base) => ({ ...base, zIndex: 9999 })
                                        }}
                                        className='h-[48px] mt-2 '
                                        placeholder="Select Manager"
                                        options={userList.map(lead => ({
                                            label: lead.first_name,
                                            value: lead.id
                                        }))}
                                        value={formData.assignedTo}
                                        onChange={(selected) => setFormData({ ...formData, assignedTo: selected[0] })}
                                    />
                                    {error.assignedTo && <p className="text-red-600 text-sm mt-1">{error.assignedTo}</p>}
                                </div>
                                <div>
                                    <span className='input__label pb-2 block'>Subject</span>
                                    <textarea
                                        type="textarea"
                                        id="subject"
                                        name="subject"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="text__area p-2"
                                        placeholder="Subject"
                                    />
                                    {error.subject && <p className="text-red-600 text-sm mt-1">{error.subject}</p>}
                                </div>
                            </div>
                            <div className='mt-10'>
                                <button type="submit" className='submit__btn w-full h-12'>Submit</button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {/* Pagination */}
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

export default Ticket