import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { BiEditAlt, BiTrash } from 'react-icons/bi';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import Select from 'react-select';
import { IoCloseSharp } from 'react-icons/io5';
import { FiSearch } from 'react-icons/fi';
import { axisModuleSuccess } from './AxisSlice';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { addFileIcon, addMerchantModules, merchantModuleList, updateMerchantModules, updateModules } from '../../utilities/axios';
import { AxiosError } from '../../utilities/SessionExpiry';
import { gettelemetry } from '../../utilities/Api.config';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import axios from 'axios';
// import { gettelemetry } from '../../utilities/Api.config';

const MerchantModules = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const itemsPerPage = 10;
    const [searchQuery, setSearchQuery] = useState('');
    const [icon, setIcon] = useState('');
    const [mainSelection, setMainSelection] = useState(null);
    const [popup, setPopup] = useState(false);
    const [updatePopup, setUpdatePopup] = useState(false);
    const [loader, setLoader] = useState(false);
    const [moduleData, setModuleData] = useState([]);

    const token = useSelector((state) => state.login?.login?.token);
    const modules = useSelector((state) => state.axis?.axisModuleList);
    const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
    const filteredModules = modules?.filter(item => item?.status === "0" || item?.status === "1");

    const [formData, setFormData] = useState({ module_name: '', role: null });
    const [formDataError, setFormDataError] = useState({});
    const [formData1, setFormData1] = useState({
        module_name: '',
        parent_id: '',
        id: '',
        status: 1
    });
    const [formDataError1, setFormDataError1] = useState({});
    const [selectedLead, setSelectedLead] = useState(null);

    const fetchModuleList = async () => {
        const telemetryObj = await gettelemetry();
        const params = {
            page: currentPage,
            size: itemsPerPage,
            search: String(searchQuery) || ''
        };

        if (mainSelection?.value !== undefined) {
            params.status = mainSelection.value;
        }

        const queryString = new URLSearchParams(params).toString();
        const url = `?${queryString}`;

        try {
            setLoader(true);
            const encryptedData = encryptLocal(JSON.stringify({ telemetry: telemetryObj }));
            const response = await merchantModuleList(url, token, navigate, { data: encryptedData });
            console.log(response)
            const decrypted = decryptLocal(response?.data?.data);
            const userData = JSON.parse(decrypted);
            console.log("module userData", userData)
            dispatch(axisModuleSuccess(userData?.data));
            const total = parseInt(userData?.totalCount) || 0;
            setTotalPages(Math.ceil(total / itemsPerPage));
        } catch (error) {
            AxiosError(navigate, error);
        } finally {
            setLoader(false);
        }
    };

    const fetchModuledatas = async () => {
        const telemetryObj = await gettelemetry();
        const params = {
            page: currentPage,
            size: 100,
        };

        if (mainSelection?.value !== undefined) {
            params.status = mainSelection.value;
        }

        const queryString = new URLSearchParams(params).toString();
        const url = `?${queryString}`;

        try {
            const encryptedData = encryptLocal(JSON.stringify({ telemetry: telemetryObj }));
            const response = await merchantModuleList(url, token, navigate, { data: encryptedData });
            console.log(response)
            const decrypted = decryptLocal(response?.data?.data);
            const userData = JSON.parse(decrypted);
            console.log("module userData", userData)
            // dispatch(axisModuleSuccess(userData?.data));
            // setModuleData(userData)

            setModuleData(Object.values(userData?.data));
            console.log("moduless", moduleData)
        } catch (error) {
            AxiosError(navigate, error);
        } finally {
        }
    };


    useEffect(() => {
        fetchModuledatas()
    }, []);

    useEffect(() => {
        setCurrentPage(0);
    }, [mainSelection, searchQuery]);

    useEffect(() => {
        if (token) fetchModuleList();
    }, [token, mainSelection, currentPage, searchQuery]);


    const handlePopup = () => {
        setPopup(prev => !prev);
    };

    useEffect(() => {
        if (popup === true) {
            // Only reset when popup opens
            setFormData({ module_name: '', role: null });
            setFormDataError({});
        }
    }, [popup]);

    // const handleUpdatePopup = (item) => {
    //     setUpdatePopup(true);
    //     setSelectedLead({ value: item?.id, label: item?.module });
    //     setFormData1({
    //         id: item?.id,
    //         module_name: item?.module,
    //         parent_id: item?.parent_id,
    //         status: item?.status
    //     });
    // };

    // const handleUpdatePopup = (item) => {
    //     console.log("EDIT ITEM:", item);

    //     const currentModule = moduleData.find(
    //         m => String(m.id) === String(item.id)
    //     );

    //     console.log("CURRENT MODULE FROM MODULE DATA:", currentModule);

    //     const selectedParent = moduleData.find(
    //         m => String(m.id) === String(currentModule?.parent_id)
    //     );

    //     console.log("SELECTED PARENT:", selectedParent);

    //     setUpdatePopup(true);

    //     setFormData1({
    //         id: item.id,
    //         module_name: currentModule?.module,
    //         parent_id: selectedParent
    //             ? { value: selectedParent.id, label: selectedParent.module }
    //             : null,

    //         status: currentModule?.status
    //     });
    // };



    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData1((prev) => ({ ...prev, [name]: value }));
    };

    const updateModule = async (e) => {
        e.preventDefault();

        const errors = {};
        if (!formData1.module_name) {
            errors.module_name = 'Module name is required';
        } else if (formData1.module_name.length < 3 || formData1.module_name.length > 25) {
            errors.module_name = 'Module name must be between 3 and 25 characters';
        }

        if (Object.keys(errors).length > 0) return setFormDataError1(errors);

        const data = {
            id: String(selectedLead?.value || formData1?.id),
            module_name: String(formData1?.module_name),
            parent_id: String(formData1.parent_id?.value) || "",
            status: String(formData1.status)
        };
        console.log(data)

        try {
            const payload = { data: encryptLocal(JSON.stringify(data)) };
            const res = await updateMerchantModules(payload, token, navigate);
            console.log(res)
            const userData = JSON.parse(decryptLocal(res?.data?.data));
            console.log(userData)
            if (userData?.status === "200") {
                ToastSuccess(userData?.Msg);
                setUpdatePopup(false);
                setFormData1({ module_name: '', parent_id: '', status: 1 });
                fetchModuleList();
            } else {
                ToastError(userData?.data?.Err);
            }
        } catch (err) {
            ToastError("Something went wrong");
        }
    };

    const handleDelete = async (item) => {
        const data = {
            id: String(item?.id),
            module_name: item?.module,
            parent_id: item?.parent_id || '',
            status: "2"
        };


        console.log(data);

        try {
            const payload = { data: encryptLocal(JSON.stringify(data)) };
            const res = await updateMerchantModules(payload, token, navigate);
            const userData = JSON.parse(decryptLocal(res?.data?.data));
            console.log(userData);

            if (userData?.status === "200") {
                ToastSuccess(userData?.Msg);
                fetchModuleList();
            } else {
                ToastError(userData?.data?.Err || 'Failed to delete');
            }
        } catch (err) {
            ToastError("Something went wrong");
        }
    };


    const [moduleIcon, setModuleIcon] = useState(null);
    const [iconPreview, setIconPreview] = useState(null);
    const [svgCode, setSvgCode] = useState("");
    const [iconType, setIconType] = useState("image"); // image | svg
    const [iconError, setIconError] = useState("");
    const [iconFileName, setIconFileName] = useState("");

   const validateModuleIcon = ({ iconType, moduleIcon, svgCode }) => {

    // 🔹 IMAGE VALIDATION (ONLY IF FILE EXISTS)
    if (iconType === "image" && moduleIcon) {
        const allowedTypes = [
            "image/svg+xml",
            "image/png",
            "image/jpeg",
            "image/jpg",
        ];

        if (!allowedTypes.includes(moduleIcon.type)) {
            return "Only SVG, PNG, JPG images are allowed";
        }

        const maxSize = 100 * 1024; // 100 KB
        if (moduleIcon.size > maxSize) {
            return "Icon size must be less than 100 KB";
        }
    }

    // 🔹 SVG VALIDATION (ONLY IF SVG EXISTS)
    if (iconType === "svg" && svgCode?.trim()) {
        const trimmedSvg = svgCode.trim();

        if (!trimmedSvg.startsWith("<svg")) {
            return "Invalid SVG format";
        }

        if (!trimmedSvg.endsWith("</svg>")) {
            return "SVG must end with </svg>";
        }

        if (trimmedSvg.includes("<script")) {
            return "SVG cannot contain script tags";
        }
    }

    return "";
};


    const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.module_name) {
        ToastError("Module name required");
        return;
    }

    // 🔹 IMAGE SELECTED
    if (iconType === "image" && moduleIcon) {
        await imageUpload();
        return;
    }

    // 🔹 SVG ENTERED
    if (iconType === "svg" && svgCode?.trim()) {
        await addModules(svgCode);
        return;
    }

    // 🔹 NO ICON (OPTIONAL)
    await addModules("");   // 👈 EMPTY PATH
};


    const imageUpload = async () => {
        try {
            const telemetryObj = await gettelemetry();

            // 👇 This must be encrypted (you already have encryptLocal)
            const plainData = {
                telemetry: telemetryObj
            };

            const encryptedData = encryptLocal(JSON.stringify(plainData));

            const formData = new FormData();
            formData.append("file", moduleIcon);   // 👈 FILE
            formData.append("data", encryptedData); // 👈 ENCRYPTED STRING

            const res = await axios.post(
                "https://master-panel-v1.haodapay.com/file/upload",
                formData,
                {
                    headers: {
                        token: token // 👈 JWT TOKEN ONLY
                        // ❌ DO NOT add Content-Type
                    }
                }
            );

            console.log("UPLOAD RESPONSE 👉", res.data);

            if (res.data?.status === 200) {
                // 👇 backend path
                addModules(res.data.path);
            } else {
                ToastError("Image upload failed");
            }
        } catch (err) {
            console.error(err);
            ToastError("Image upload error");
        }
    };

    const addModules = async (iconPath) => {
        // const errors = {};
        // if (!formData.module_name) {
        //     errors.module_name = 'Module name is required';
        // }
        // if (Object.keys(errors).length > 0) return setFormDataError(errors);

        try {
            const telemetryObj = await gettelemetry();

            const data = {
                module_name: formData.module_name,
                parent_id: String(formData.role || ""),
                path: String(iconPath || ""), // 👈 IMAGE PATH or SVG CODE
                telemetry: telemetryObj
            };

            console.log(data)
            const payload = { data: encryptLocal(JSON.stringify(data)) };
            const res = await addMerchantModules(payload, token, navigate);
            const result = JSON.parse(decryptLocal(res?.data?.data));

            if (result?.status === "200") {
                ToastSuccess(result?.Msg);
                setPopup(false);
                fetchModuleList();
            } else {
                ToastError(result?.data?.Err || "Submission failed");
            }
        } catch {
            ToastError("Something went wrong");
        }
    };

    const FILE_BASE_URL = "http://13.232.223.253";


    const handleUpdateSubmit = async (e) => {
    e.preventDefault();

    if (!formData1.module_name) {
        ToastError("Module name required");
        return;
    }

    // 🔹 IMAGE UPDATED
    if (iconType === "image" && moduleIcon) {
        await updateImageUpload();
        return;
    }

    // 🔹 SVG UPDATED
    if (iconType === "svg" && svgCode?.trim()) {
        await updateModuleWithPath(svgCode);
        return;
    }

    // 🔹 ICON NOT CHANGED
    await updateModuleWithPath(formData1.path || "");
};


    const updateImageUpload = async () => {
        try {
            const telemetryObj = await gettelemetry();

            const encryptedData = encryptLocal(
                JSON.stringify({ telemetry: telemetryObj })
            );

            const form = new FormData();
            form.append("file", moduleIcon);
            form.append("data", encryptedData);

            const res = await axios.post(
                "https://master-panel-v1.haodapay.com/file/upload",
                form,
                {
                    headers: {
                        token: token
                    }
                }
            );

            if (res.data?.status === 200) {
                updateModuleWithPath(res.data.path); // 👈 final update
            } else {
                ToastError("Image upload failed");
            }
        } catch (err) {
            ToastError("Image upload error");
        }
    };

    const updateModuleWithPath = async (iconPath) => {
        try {
            const telemetryObj = await gettelemetry();

            const data = {
                id: String(formData1.id),
                module_name: String(formData1.module_name),
                parent_id: String(formData1.parent_id?.value || ""),
                path: String(iconPath),
                status: String(formData1.status),
                telemetry: telemetryObj
            };

            const payload = {
                data: encryptLocal(JSON.stringify(data))
            };

            const res = await updateMerchantModules(payload, token, navigate);
            const result = JSON.parse(decryptLocal(res?.data?.data));

            if (result?.status === "200") {
                ToastSuccess(result?.Msg);
                setUpdatePopup(false);
                fetchModuleList();
            } else {
                ToastError(result?.data?.Err || "Update failed");
            }
        } catch (err) {
            ToastError("Something went wrong");
        }
    };

    //     const handleUpdatePopup = (item) => {
    //         const currentModule = moduleData.find(
    //             m => String(m.id) === String(item.id)
    //         );

    //         setUpdatePopup(true);

    //         setFormData1({
    //             id: currentModule.id,
    //             module_name: currentModule.module,
    //             parent_id: currentModule.parent_id
    //                 ? {
    //                     value: currentModule.parent_id,
    //                     label: moduleData.find(m => m.id === currentModule.parent_id)?.module
    //                 }
    //                 : null,
    //             status: currentModule.status
    //         });

    //         // 🔹 ICON PRELOAD
    //         if (currentModule?.path?.startsWith("<svg")) {
    //             setIconType("svg");
    //             setSvgCode(currentModule.path);
    //             setIconPreview(null);
    //             setIconFileName("");
    //             setModuleIcon(null);
    //         } else {
    //             setIconType("image");
    //             setIconPreview(`${FILE_BASE_URL}${currentModule.path}`);
    //             setIconFileName(currentModule.path.split("/").pop());
    //             setSvgCode("");
    //         }

    //         setIconError("");
    //         console.log("ITEM:", item);
    // console.log("MODULE DATA:", moduleData);

    //     };

    const handleUpdatePopup = (item) => {
        const currentModule = moduleData.find(
            m => String(m.id) === String(item.id)
        );

        if (!currentModule) return;

        const parentOption = currentModule.parent_id
            ? moduleData.find(
                m => String(m.id) === String(currentModule.parent_id)
            )
            : null;

        setUpdatePopup(true);

        setFormData1({
            id: currentModule.id,
            module_name: currentModule.module,
            parent_id: parentOption
                ? {
                    value: parentOption.id,
                    label: parentOption.module
                }
                : null,
            status: currentModule.status,
        });

        // 🔹 ICON PRELOAD
        if (currentModule?.path?.startsWith("<svg")) {
            setIconType("svg");
            setSvgCode(currentModule.path);
            setIconPreview(null);
            setIconFileName("");
            setModuleIcon(null);
        } else {
            setIconType("image");
            setIconPreview(`${FILE_BASE_URL}${currentModule.path}`);
            setIconFileName(currentModule.path?.split("/").pop() || "");
            setSvgCode("");
        }

        setIconError("");
    };

    return (
        <div>
            <div className='flex items-center justify-between gap-3'>
                <div>
                    {/* {permission?.some((mod) => mod.module_id === 28 &&
                        mod.permissions?.some((perm) => perm.permission_id === 110)) && ( */}
                            <button className='add__btn px-4 py-2 ml-auto cursor-pointer' onClick={handlePopup}>
                                Add Module
                            </button>
                </div>
                <div className="search__container flex items-center px-4">
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        type="search"
                        placeholder="Search here..."
                    />
                    <button onClick={fetchModuleList} style={{ color: "#0A84FF" }}>
                        <FiSearch />
                    </button>
                </div>
            </div>

            <div className='tableList__container'>
                <table>
                    <thead>
                        <tr>
                            <th>S.No</th>
                            <th>Module</th>
                            <th>Status</th>
                            <th>Created At</th>
                            <th>Icon</th>
                            <th>Update</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loader ? (
                            <tr className='py-10'>
                                <td colSpan="12" className="text-center">
                                    <LoaderWrapper isLoading={loader} />
                                </td>
                            </tr>
                        ) : filteredModules?.length > 0 ? (
                            filteredModules.map((item, index) => (
                                <tr key={item?.id}>
                                    <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                    <td>{item?.module}</td>
                                    <td>
                                        {item?.status === "1" ? (
                                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-medium">Active</span>
                                        ) : (
                                            <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm font-medium">Inactive</span>
                                        )}
                                    </td>
                                    <td>{dayjs(item?.created_at).format("DD-MM-YYYY hh:mm A")}</td>
                                    <td className="text-center flex justify-center items-center">
                                        <div className=''>
                                            {item?.path ? (
                                                item.path.trim().startsWith("<svg") ? (
                                                    // 🔹 SVG CODE
                                                    <div
                                                        className="mx-auto object-contain"
                                                        dangerouslySetInnerHTML={{ __html: item.path }}
                                                    />
                                                ) : (
                                                    // 🔹 IMAGE FILE
                                                    <img
                                                        src={`${FILE_BASE_URL}${item.path}`}
                                                        alt="module icon"
                                                        className="object-contain p-2 mx-auto"
                                                    />
                                                )
                                            ) : (
                                                "-"
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className='flex gap-3 justify-center'>
                                            {/* {permission?.some((mod) => mod.module_id === 28 &&
                                                mod.permissions?.some((perm) => perm.permission_id === 111)) && ( */}
                                                    <button
                                                        onClick={() => handleUpdatePopup(item)}
                                                        className='bg-[#0A84FF] cursor-pointer text-[#FFF] border border-[#0A84FF] text-lg p-1 rounded-sm'
                                                    >
                                                        <span className='text-[#FFF]'><BiEditAlt /></span>
                                                    </button>
                                            {permission?.some((mod) => mod.module_id === 28 &&
                                                mod.permissions?.some((perm) => perm.permission_id === 112)) && (
                                                    <button
                                                        onClick={() => handleDelete(item)}
                                                        className='bg-red-500 cursor-pointer  border border-red-600 text-lg p-1 rounded-sm'
                                                    > <span className='text-[#FFF]'><BiTrash /></span>
                                                    </button>)}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="12" className='text-center py-4 text-white'>No Data</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Module Popup */}
            <div className={`user__popupContainer ${popup ? "open" : ""} flex overflow-auto justify-center`}>
                <div className='user__popup overflow-auto bg-white px-5 py-7'>
                    <div className='flex items-center'>
                        <span className='add__departName mb-5 block'>Add Module</span>
                        <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
                            <IoCloseSharp className='close__icon' />
                        </div>
                    </div>

                    <form className='' onSubmit={handleSubmit}>
                        <div className='grid overflow-auto gap-5'>
                            <div>
                                <span className='input__label mb-2 block'>Module Name</span>
                                <input
                                    className='popup__input px-4'
                                    placeholder='Enter Module Name'
                                    value={formData.module_name}
                                    onChange={(e) => setFormData({ ...formData, module_name: e.target.value })}
                                />
                                {formDataError.module_name && <p className="text-red-600 text-sm mt-1">{formDataError.module_name}</p>}
                            </div>

                            <div>
                                <span className='input__label block'>Select Parent Module</span>
                                <Select
                                    key={popup ? "open" : "close"}
                                    className="select__option h-[45px] mt-2"
                                    options={(moduleData || []).map((item) => ({
                                        value: item.id,
                                        label: item.module
                                    }))}
                                    placeholder="Select Parent"
                                    value={formData.role?.label}
                                    onChange={(selected) => {
                                        console.log("Selected Role:", selected?.value);
                                        console.log("Selected Role:", selected?.label);
                                        setFormData({ ...formData, role: selected?.value });
                                    }}
                                />

                                {formDataError.role && <p className="text-red-500 text-xs mt-1">{formDataError.role}</p>}
                            </div>

                            <div>
                                <span className="input__label block mb-3">Module Icon Type</span>

                                <div className="flex gap-6">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="iconType"
                                            value="image"
                                            checked={iconType === "image"}
                                            onChange={() => setIconType("image")}
                                        />
                                        <span className="text-sm">Image Upload</span>
                                    </label>

                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="iconType"
                                            value="svg"
                                            checked={iconType === "svg"}
                                            onChange={() => setIconType("svg")}
                                        />
                                        <span className="text-sm">SVG Code</span>
                                    </label>
                                </div>
                            </div>

                            {iconType === "image" && (
                                <div className="mt-4">
                                    <span className="input__label block mb-2">Module Icon (Image)</span>

                                    <label className="flex items-center gap-3 cursor-pointer justify-between border border-dashed border-gray-400 p-3 rounded-lg hover:border-blue-500">
                                        <input
                                            type="file"
                                            accept=".svg,.png,.jpg,.jpeg"
                                            hidden
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (!file) return;

                                                const error = validateModuleIcon({
                                                    iconType: "image",
                                                    moduleIcon: file,
                                                    svgCode: ""
                                                });

                                                if (error) {
                                                    setIconError(error);
                                                    return;
                                                }

                                                setIconError("");
                                                setModuleIcon(file);
                                                setIconPreview(URL.createObjectURL(file));
                                                setIconFileName(file.name); // ✅ FILE NAME STORE
                                            }}
                                        />
                                        <span className="text-sm text-gray-600 truncate max-w-[220px]">
                                            {iconFileName ? iconFileName : "Upload SVG / PNG / JPG"}
                                        </span>
                                        {iconFileName && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setModuleIcon(null);
                                                    setIconPreview(null);
                                                    setIconFileName("");
                                                }}
                                                className="text-xs text-red-500 mt-1"
                                            >
                                                <span className='text-lg bg-red-200 block text-red-700 mt-1 '><IoCloseSharp /></span>
                                            </button>
                                        )}
                                    </label>

                                    {iconPreview && (
                                        <div className="mt-3">
                                            <img
                                                src={iconPreview}
                                                alt="icon preview"
                                                className="w-10 h-10 object-contain"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {iconType === "svg" && (
                                <div className="mt-4">
                                    <span className="input__label block mb-2">Module Icon (SVG)</span>

                                    <textarea
                                        className="outline-none text-sm h-30 rounded-lg w-full p-4 border border-gray-300 placeholder:text-sm placeholder:text-gray-500 font-mono"
                                        placeholder="<svg xmlns='http://www.w3.org/2000/svg' ... ></svg>"
                                        value={svgCode}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            setSvgCode(value);

                                            const error = validateModuleIcon({
                                                iconType: "svg",
                                                moduleIcon: null,
                                                svgCode: value
                                            });

                                            setIconError(error);
                                        }}
                                    />


                                    {svgCode && (
                                        <div className="mt-3 px-2 pt-2 pb-5 flex flex-col gap-2 border border-gray-300 rounded">
                                            <span className="text-xs text-gray-500">Preview</span>
                                            <div
                                                className="w-10 h-10"
                                                dangerouslySetInnerHTML={{ __html: svgCode }}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}


                            {iconError && (
                                <p className="text-red-500 text-sm mt-2">
                                    {iconError}
                                </p>
                            )}

                        </div>

                        <div className='mt-10 sticky bottom-2'>
                            <button type="submit" className='submit__btn w-full h-12'>Submit</button>
                        </div>
                    </form>
                </div>
            </div>

          
          
            {/* ================= UPDATE MODULE POPUP ================= */}
            <div className={`user__popupContainer ${updatePopup ? "open" : ""} flex justify-center overflow-auto`}>
                <div className="user__popup bg-white px-5 py-7 overflow-auto">

                    {/* HEADER */}
                    <div className="flex items-center mb-5">
                        <span className="add__departName">Update Module</span>
                        <div
                            className="close__container ml-auto cursor-pointer"
                            onClick={() => {
                                setUpdatePopup(false);
                                setIconError("");
                            }}
                        >
                            <IoCloseSharp className="close__icon" />
                        </div>
                    </div>

                    <form onSubmit={handleUpdateSubmit} className="grid gap-5">

                        {/* MODULE NAME */}
                        <div>
                            <span className="input__label mb-2 block">Module Name</span>
                            <input
                                className="popup__input px-4"
                                value={formData1.module_name}
                                onChange={(e) =>
                                    setFormData1({ ...formData1, module_name: e.target.value })
                                }
                            />
                        </div>

                        {/* PARENT MODULE */}

                        <div className="flex flex-col gap-1">
                            <label className="input__label">
                                Select Parent Module
                            </label>

                            <Select
                                className="select__option mt-2 text-sm"
                                classNamePrefix="react-select"
                                options={(moduleData || []).map(item => ({
                                    value: item.id,
                                    label: item.module,
                                }))}
                                placeholder="Select Parent"
                                value={formData1.parent_id}   // ✅ full object
                                onChange={(selected) => {
                                    console.log("SELECT ONCHANGE:", selected);
                                    setFormData1({
                                        ...formData1,
                                        parent_id: selected,      // ✅ store full object
                                    });
                                }}
                            />

                            {formDataError1.parent_id && (
                                <span className="error__msg mt-1">
                                    {formDataError1.parent_id}
                                </span>
                            )}
                        </div>


                        {/* ICON TYPE */}
                        <div>
                            <span className="input__label block mb-3">Module Icon Type</span>
                            <div className="flex gap-6">

                                {/* IMAGE */}
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={iconType === "image"}
                                        onChange={() => {
                                            setIconType("image");
                                            setSvgCode("");
                                        }}
                                    />
                                    Image Upload
                                </label>

                                {/* SVG */}
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={iconType === "svg"}
                                        onChange={() => {
                                            setIconType("svg");
                                            setIconPreview(null);
                                            setModuleIcon(null);
                                            setIconFileName("");
                                        }}
                                    />
                                    SVG Code
                                </label>

                            </div>
                        </div>

                        {/* IMAGE UPLOAD */}
                        {iconType === "image" && (
                            <div>
                                <span className="input__label block mb-2">Module Icon (Image)</span>

                                <label className="flex items-center justify-between border border-dashed p-3 rounded cursor-pointer">
                                    <input
                                        type="file"
                                        hidden
                                        accept=".svg,.png,.jpg,.jpeg"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (!file) return;

                                            setModuleIcon(file);
                                            setIconPreview(URL.createObjectURL(file));
                                            setIconFileName(file.name);
                                            setSvgCode("");
                                        }}
                                    />

                                    <span className="text-sm truncate max-w-[220px]">
                                        {iconFileName || "Upload SVG / PNG / JPG"}
                                    </span>

                                    {iconFileName && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setModuleIcon(null);
                                                setIconPreview(null);
                                                setIconFileName("");
                                            }}
                                            className="text-red-500"
                                        >
                                            <IoCloseSharp />
                                        </button>
                                    )}
                                </label>

                                {iconPreview && (
                                    <img
                                        src={iconPreview}
                                        alt="preview"
                                        className="w-10 h-10 object-contain mt-3"
                                    />
                                )}
                            </div>
                        )}

                        {/* SVG CODE */}
                        {iconType === "svg" && (
                            <div>
                                <span className="input__label block mb-2">Module Icon (SVG)</span>

                                <textarea
                                    className="outline-none text-sm h-30 rounded-lg w-full p-4 border border-gray-300 font-mono"
                                    placeholder="<svg xmlns='http://www.w3.org/2000/svg'></svg>"
                                    value={svgCode}
                                    onChange={(e) => {
                                        const value = e.target.value;

                                        setSvgCode(value);      // ✅ NEW SVG
                                        setIconPreview(null);   // ✅ CLEAR OLD IMAGE
                                        setModuleIcon(null);    // ✅ CLEAR FILE
                                        setIconFileName("");    // ✅ CLEAR NAME

                                        const error = validateModuleIcon({
                                            iconType: "svg",
                                            moduleIcon: null,
                                            svgCode: value
                                        });

                                        setIconError(error);
                                    }}
                                />

                                {/* SVG PREVIEW */}
                                {svgCode && (
                                    <div className="mt-3 px-2 pt-2 pb-5 border border-gray-300 rounded">
                                        <span className="text-xs text-gray-500">Preview</span>
                                        <div
                                            className="w-10 h-10"
                                            dangerouslySetInnerHTML={{ __html: svgCode }}
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ERROR */}
                        {iconError && (
                            <p className="text-red-500 text-sm">{iconError}</p>
                        )}

                        {/* SUBMIT */}
                        <button type="submit" className="submit__btn w-full h-12 mt-5">
                            Update Module
                        </button>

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
                    forcePage={currentPage}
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

export default MerchantModules;
