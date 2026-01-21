import { Download } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { FaDownload, FaPhoneAlt } from 'react-icons/fa'
import { FiSearch, FiUpload } from 'react-icons/fi'
import { GoDotFill } from 'react-icons/go'
import { HiOutlineMailOpen } from 'react-icons/hi'
import { IoCloseSharp } from 'react-icons/io5'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import Select from 'react-dropdown-select'
import ReactPaginate from 'react-paginate'
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md'
import { gettelemetry } from '../../utilities/Api.config'
import { marketingAddLeads, marketingLeadList, uploadBulkLead } from '../../utilities/axios'
import { ToastError, ToastSuccess } from '../../utilities/toast'
import { leadListSuccess } from '../marketing/MarketingSlice'
import { decryptLocal, encryptLocal } from '../../utilities/crypto'
import LoaderWrapper from '../../component/loader/LoaderWrapper'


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
    { label: 'Andaman and Nicobar Islands', value: 'Andaman and Nicobar Islands' },
    { label: 'Chandigarh', value: 'Chandigarh' },
    { label: 'Dadra and Nagar Haveli and Daman and Diu', value: 'Dadra and Nagar Haveli and Daman and Diu' },
    { label: 'Delhi', value: 'Delhi' },
    { label: 'Jammu and Kashmir', value: 'Jammu and Kashmir' },
    { label: 'Ladakh', value: 'Ladakh' },
    { label: 'Lakshadweep', value: 'Lakshadweep' },
    { label: 'Puducherry', value: 'Puducherry' },
];

const mainOptions = [
    { value: 0, label: "Not Started" },
    { value: 1, label: "Follow Up" },
    { value: 2, label: "Completed" },
    { value: 3, label: "In Progress" }
];

const LeadList = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [popup, setPopup] = useState(false);
    const [leadPopup, setLeadPopup] = useState(false);
    const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
    const itemsPerPage = 10;
    const token = useSelector((state) => state.login?.login?.token);
    const userId = useSelector((state) => state.login?.login?.user_id);
    const userList = useSelector((state) => state.marketing?.leadList);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");
    const [mainSelection, setMainSelection] = useState(null);
    const [loader, setLoader] = useState(false);
    const [formErrors, setFormErrors] = useState({});

    const handlePopup = () => {
        setPopup(!popup);
    };

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        phone: '',
        assignedBy: null,
        status: null,
        state: null,
    });

    const fetchSupportUsersList = async () => {
        const telemetryObj = await gettelemetry();
        const params = {
            page: currentPage,
            size: itemsPerPage,
            search: String(searchQuery) || "",
        };

        if (
            mainSelection !== null &&
            mainSelection !== undefined &&
            mainSelection.value !== undefined
        ) {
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
        console.log("Final URL:", url);

        try {
            setLoader(true);
            const data = { telemetry: telemetryObj };

            const encryptedData = encryptLocal(JSON.stringify(data));
            const bodyData = { data: encryptedData };

            const response = await marketingLeadList(url, token, navigate, bodyData);
            console.log(response);
            const decryptData = decryptLocal(response?.data?.data);
            const userData = JSON.parse(decryptData);
            console.log("User data:", userData);
            const total = parseInt(response?.data?.totalElements) || 0;
            setTotalPages(Math.ceil(total / itemsPerPage));
            dispatch(leadListSuccess(userData));
            console.log(userData?.data);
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
    }, [token, mainSelection, currentPage, searchQuery]);

    const assignRole = async (e) => {
        e.preventDefault();

        const errors = {};

        if (!formData.username.trim()) {
            errors.username = "User name is required";
        } else if (!/^[A-Za-z\s]{3,25}$/.test(formData.username.trim())) {
            errors.username = "Name must be 3 to 25 letters only";
        }

        if (!formData.email.trim()) {
            errors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            errors.email = "Invalid email format";
        }

        if (!formData.phone.trim()) {
            errors.phone = "Phone number is required";
        } else if (!/^\d{10}$/.test(formData.phone.trim())) {
            errors.phone = "Phone must be 10 digits";
        }

        if (!formData.status) {
            errors.status = "Product is required";
        }

        if (!formData.state) {
            errors.state = "State is required";
        }

        if (!formData.assignedBy) {
            errors.assignedBy = "Assigned By is required";
        }

        setFormErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        const data = {
            name: formData.username,
            email: formData.email,
            Mobile: formData.phone,
            product: formData.status.value,
            type: 1,
            state: formData.state.value,
            assignedby: formData.assignedBy.value,
        };

        try {
            const res = await marketingAddLeads(data, token, navigate);
            const decrypted = decryptLocal(res?.data?.data);
            const result = JSON.parse(decrypted);

            if (result?.status === "200") {
                setLeadPopup(false);
                await fetchSupportUsersList({ token });
                ToastSuccess(result?.Msg);
                setFormData({
                    username: '',
                    email: '',
                    phone: '',
                    assignedBy: null,
                    status: null,
                    state: null
                });
                setFormErrors({});
            } else {
                ToastError(result?.data?.Err);
            }
        } catch (err) {
            ToastError("Something went wrong");
            console.error(err);
        }
    };

    const handleLeadPopup = () => {
        setLeadPopup(!leadPopup);
    };

    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedFile) {
            ToastError("Please select a file to upload.");
            return;
        }

        const formData = new FormData();
        formData.append("file", selectedFile);

        try {
            setLoading(true);
            const response = await uploadBulkLead(formData, token, navigate);
            console.log("Response:", response.data);
            const decrypted = decryptLocal(response?.data?.data);
            const result = JSON.parse(decrypted);
            console.log(result);
            if (result?.status === "200") {
                setSelectedFile(null);
                handlePopup();
                ToastSuccess(result?.Msg);
            } else {
                ToastError(result?.Msg);
            }
        } catch (error) {
            console.error("Upload failed:", error);
            alert("Upload failed. Please check the file format or network.");
        } finally {
            setLoading(false);
        }
    };


    return (
        <div>
            <div className='flex gap-2 items-center'>
                {permission?.some((mod) => mod.module_id === 49 &&
                    mod.permissions?.some((perm) => perm.permission_id === 194)) && (
                        <button
                            onClick={handlePopup}
                            className='bg-[#0A84FF] cursor-pointer text-[#FFF] border border-[#0A84FF] px-5 text-sm py-2 rounded-md '
                        >
                            Upload Lead
                        </button>)}
                <Select
                    className='text-sm w-[100px]'
                    options={mainOptions}
                    value={mainSelection}
                    onChange={(selected) => setMainSelection(selected[0])}
                    placeholder="Choose Status"
                />
                {permission?.some((mod) => mod.module_id === 49 &&
                    mod.permissions?.some((perm) => perm.permission_id === 194)) && (
                        <button
                            className='add__btn px-4 py-2 ml-auto cursor-pointer'
                            onClick={handleLeadPopup}
                        >
                            Add Lead
                        </button>
                    )}
                <div className="search__container flex items-center px-4">
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        type="search"
                        placeholder="Search here..."
                    />
                    <button onClick={fetchSupportUsersList} style={{ color: "#0A84FF" }}>
                        <FiSearch />
                    </button>
                </div>
            </div>

            <div className='tableList__container'>
                <table>
                    <thead>
                        <tr>
                            <th>Customer ID</th>
                            <th>Company Name</th>
                            <th>Lead Name</th>
                            <th>Email</th>
                            <th>Phone Number</th>
                            <th>State</th>
                            <th>Assign BY</th>
                            <th>Role</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loader ? (
                            <tr className='py-10'>
                                <td colSpan="11" className="text-center">
                                    <LoaderWrapper isLoading={loader} />
                                </td>
                            </tr>
                        ) : userList?.length > 0 ? userList.map((item, index) => (
                            <tr key={item?.id}>
                                <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                <td>{dayjs(item?.createdAt).format('YYYY-MM-DD HH:mm:ss')}</td>
                                <td>{item?.name}</td>
                                <td>{item?.email}</td>
                                <td>{item?.mobile || "-"}</td>
                                <td>{item?.state}</td>
                                <td>{item?.assignedBy?.name}</td>
                                <td>
                                    {item?.assignedBy?.leadrole === 3 && <span className="text-center gap-x-2">Manager</span>}
                                    {item?.assignedBy?.leadrole === 2 && <span className="text-center gap-x-2">Team Lead</span>}
                                    {item?.assignedBy?.leadrole === 1 && <span className="text-center gap-x-2">Executive</span>}
                                </td>
                                <td>
                                    {item?.status === 3 && <span className="text-amber-500 flex items-center gap-x-2"><GoDotFill /> In Progress</span>}
                                    {item?.status === 2 && <span className="text-green-500 flex items-center gap-x-2"><GoDotFill /> Completed</span>}
                                    {item?.status === 1 && <span className="table__reject flex items-center gap-x-2"><GoDotFill /> Follow Up</span>}
                                    {item?.status === 0 && <span className="flex items-center gap-x-2"><GoDotFill /> Not Started</span>}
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

            <div className={`user__popupContainer flex justify-center ${popup ? "open" : ""}`}>
                <div className='user__popup bg-[#fff] px-5 py-7'>
                    <div className='flex items-center'>
                        <span className='add__departName block'>Upload Lead</span>
                        <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
                            <span><IoCloseSharp className='close__icon' /></span>
                        </div>
                    </div>

                    <form className='grid gap-x-3 gap-y-5 mt-10' onSubmit={handleSubmit} autoComplete='off'>
                        <div className='flex justify-end'>
                            <a
                                href='/leads_file.xlsx'
                                download
                                className='bg-[#0A84FF] cursor-pointer text-[#FFF] border border-[#0A84FF] px-5 text-sm flex gap-2 items-center py-2 rounded-md '
                            >
                                <FaDownload className='text-sm' />
                                <span>Sample File</span>
                            </a>
                        </div>

                        <div className='flex justify-center'>
                            <div className='w-full py-5'>
                                <div className='flex justify-center'>
                                    <label className='h-32 w-full max-w-md border border-dashed border-gray-400 rounded-md flex flex-col justify-center items-center gap-2 cursor-pointer hover:bg-gray-50'>
                                        <FiUpload className='text-xl text-gray-500' />
                                        <span className='text-gray-500 text-sm'>
                                            {selectedFile ? selectedFile.name : (loading ? "Uploading..." : "Upload")}
                                        </span>
                                        <input
                                            type='file'
                                            accept='.xlsx'
                                            className='hidden'
                                            onChange={handleFileChange}
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className='grid place-content-center col-span-1'>
                            <button className='popup__btn' type='submit' disabled={loading}>
                                {loading ? "Uploading..." : "Submit"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className={`popup__container ${leadPopup ? "open" : ""} flex justify-center`}>
                <div className='popup__content w-3/5 lg:w-1/3 px-5 py-7'>
                    <div className='flex items-center'>
                        <span className='add__departName block'>Add Lead</span>
                        <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handleLeadPopup}>
                            <IoCloseSharp className='close__icon' />
                        </div>
                    </div>
                    <form className='flex flex-col gap-y-2 mt-10' onSubmit={assignRole}>
                        <div>
                            <span className='input__label mb-2 block'>User Name</span>
                            <input
                                className='popup__input px-2.5'
                                placeholder='Enter User Name'
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            />
                            {formErrors.username && <span className='error__msg'>{formErrors.username}</span>}
                        </div>
                        <div>
                            <span className='input__label mb-2 block'>Email</span>
                            <input
                                className='popup__input px-2.5'
                                placeholder='Enter Email'
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                            {formErrors.email && <span className='error__msg'>{formErrors.email}</span>}
                        </div>
                        <div>
                            <span className='input__label mb-2 block'>Phone Number</span>
                            <input
                                className='popup__input px-2.5'
                                placeholder='Enter Phone Number'
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            />
                            {formErrors.phone && <span className='error__msg'>{formErrors.phone}</span>}
                        </div>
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
                                className='h-[45px] popup__input font-medium'
                                value={formData.status}
                                onChange={(selected) => setFormData({ ...formData, status: selected[0] })}
                            />
                            {formErrors.status && <span className='error__msg'>{formErrors.status}</span>}
                        </div>
                        <div>
                            <span className='input__label mb-2 block'>State</span>
                            <Select
                                placeholder="Select State"
                                options={indianStates}
                                className='h-[45px] popup__input font-medium'
                                value={formData.state}
                                onChange={(selected) => setFormData({ ...formData, state: selected[0] })}
                            />
                            {formErrors.state && <span className='error__msg'>{formErrors.state}</span>}
                        </div>
                        <div>
                            <span className='input__label mb-2 block'>Assigned By</span>
                            <Select
                                placeholder="Select Executive"
                                options={(userList || []).map(lead => ({
                                    label: lead.name,
                                    value: lead.id
                                }))}
                                className='h-[45px] popup__input font-medium'
                                value={formData.assignedBy}
                                onChange={(selected) => setFormData({ ...formData, assignedBy: selected[0] })}
                            />
                            {formErrors.assignedBy && <span className='error__msg'>{formErrors.assignedBy}</span>}
                        </div>
                        <div className='mt-10'>
                            <button type="submit" className='submit__btn w-full h-12'>Submit</button>
                        </div>
                    </form>
                </div>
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

export default LeadList