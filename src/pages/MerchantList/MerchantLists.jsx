import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import { AiOutlineClose } from 'react-icons/ai';
import { FiSearch } from 'react-icons/fi';
import { IoCloseSharp } from 'react-icons/io5';

import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { gettelemetry } from '../../utilities/Api.config';
import { encryptLocal, decryptLocal } from '../../utilities/crypto';
import { axisMerchantList, insertApi } from '../../utilities/axios';
import { axisMerchantListSuccess } from '../AxisConnected/AxisSlice';
import { AxiosError } from '../../utilities/SessionExpiry';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import "../style/popup.css"
import axios from 'axios';

const MerchantLists = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const token = useSelector((state) => state.login?.login?.token);
    const merchant = useSelector((state) => state.axis?.axisMerchantList);
    const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
    const [submitLoading, setSubmitLoading] = useState(false);

    const [loader, setLoader] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const itemsPerPage = 10;
    const [searchQuery, setSearchQuery] = useState("");

    /* GST POPUP STATES */
    const [popup, setPopup] = useState(false);
    const [selectedMerchant, setSelectedMerchant] = useState(null);

    const [formData, setFormData] = useState({ gst: "" });
    const [formDataError, setFormDataError] = useState({});
    const [moduleIcon, setModuleIcon] = useState(null);
    const [iconPreview, setIconPreview] = useState(null);
    const [iconFileName, setIconFileName] = useState("");

    /* ---------------- FETCH MERCHANT LIST ---------------- */
    const fetchMerchant = async () => {
        try {
            setLoader(true);
            const telemetryObj = await gettelemetry();

            const params = new URLSearchParams({
                page: currentPage * itemsPerPage,
                size: itemsPerPage,
                Search: searchQuery
            }).toString();

            const body = {
                data: encryptLocal(JSON.stringify({ telemetry: telemetryObj }))
            };

            const res = await axisMerchantList(`?${params}`, token, navigate, body);
            const result = JSON.parse(decryptLocal(res?.data?.data));

            setTotalPages(Math.ceil((result?.totalCount || 0) / itemsPerPage));
            dispatch(axisMerchantListSuccess(result?.data || []));
        } catch (err) {
            AxiosError(navigate, err);
        } finally {
            setLoader(false);
        }
    };

    useEffect(() => {
        fetchMerchant();
    }, [currentPage, searchQuery]);

    /* ---------------- SEARCH ---------------- */
    const handleClear = () => {
        setSearchQuery("");
        setCurrentPage(0);
    };

    const handleSearch = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(0);
    };

    /* ---------------- GST POPUP ---------------- */
    const handlePopup = (item = null) => {
        setSelectedMerchant(item);
        setFormData({ gst: "" });
        setModuleIcon(null);
        setIconPreview(null);
        setIconFileName("");
        setPopup(!popup);
    };

    /* ---------------- IMAGE UPLOAD ---------------- */
    const imageUpload = async () => {
        try {
            const telemetryObj = await gettelemetry();
            const encryptedData = encryptLocal(JSON.stringify({ telemetry: telemetryObj }));

            const form = new FormData();
            form.append("file", moduleIcon);
            form.append("data", encryptedData);

            const res = await axios.post(
                "https://master-panel-v1.haodapay.com/file/upload",
                form,
                { headers: { token } }
            );

            if (res.data?.status === 200) {
                await addGstFile(res.data.path);
            } else {
                ToastError("Image upload failed");
            }
        } catch {
            ToastError("Image upload error");
        }
    };

    /* ---------------- ADD GST FILE ---------------- */
    const addGstFile = async (iconPath) => {
        try {
            const telemetryObj = await gettelemetry();

            const requestData = {
                Dname: "merchant_pay",
                Tname: "merchants",
                Set: {
                    gst: formData.gst,
                    gstfile: iconPath
                },
                Where: { mid: selectedMerchant?.mid },
                Limit: "1"
            };

            const payload = { data: encryptLocal(JSON.stringify(requestData)) };
            const res = await insertApi(payload, token, navigate);
            const result = JSON.parse(decryptLocal(res?.data?.data));

            if (result?.status === "200") {
                ToastSuccess(result?.Msg || "GST added successfully");
                setPopup(false);
                fetchMerchant();
            } else {
                ToastError("Submission failed");
            }
        } catch {
            ToastError("Something went wrong");
        }
    };

    // const handleSubmit = async (e) => {
    //     e.preventDefault();

    //     if (!formData.gst) {
    //         ToastError("GST Number required");
    //         return;
    //     }
    //     if (!moduleIcon) {
    //         ToastError("GST file required");
    //         return;
    //     }

    //     await imageUpload();
    // };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validateGST = (gst) => {
            const gstRegex =
                /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
            return gstRegex.test(gst);
        };

        // RESET ERROR
        setFormDataError({});

        // GST EMPTY CHECK
        if (!formData.gst.trim()) {
            setFormDataError({ gst: "GST number is required" });
            return;
        }

        // GST FORMAT CHECK
        if (!validateGST(formData.gst.trim())) {
            setFormDataError({ gst: "Invalid GST number format" });
            return;
        }

        // FILE CHECK
        if (!moduleIcon) {
            ToastError("GST file required");
            return;
        }

        try {
            setSubmitLoading(true); // loader ON
            await imageUpload();    // upload + submit
        } catch (err) {
            ToastError("Submission failed");
        } finally {
            setSubmitLoading(false); // loader OFF
        }
    };



    return (
        <div>
            {/* HEADER */}
            <div className='flex justify-between items-center mb-3'>
                <span className='text-base font-semibold'>Merchant List</span>
                <div className="search__container flex items-center px-4">
                    <input
                        className="border rounded py-1 px-2"
                        placeholder="Search Name or Email..."
                        value={searchQuery}
                        onChange={handleSearch}
                    />
                    {searchQuery && (
                        <button onClick={handleClear}>
                            <AiOutlineClose size={14} />
                        </button>
                    )}
                    <FiSearch />
                </div>
            </div>

            {/* TABLE */}
            <div className='tableList__container'>
                <table>
                    <thead>
                        <tr>
                            <th>S.No</th>
                            <th>MID</th>
                            <th>Name</th>
                            <th>Mobile</th>
                            <th>Email</th>
                            <th>Wallet Amount</th>
                            <th>Status</th>
                            {permission?.some(
                                                (mod) =>
                                                    (mod.module_id === 13 &&
                                                        mod.permissions?.some((perm) => perm.permission_id === 51)) ||
                                                    (mod.module_id === 10 &&
                                                        mod.permissions?.some((perm) => perm.permission_id === 39))
                                            ) && (
                                                    
                            <th> GST</th>
                                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {loader ? (
                            <tr>
                                <td colSpan="6"><LoaderWrapper isLoading /></td>
                            </tr>
                        ) : merchant?.length ? (
                            merchant.map((item, index) => (
                                <tr key={item.mid}>
                                    <td>{currentPage * itemsPerPage + index + 1}</td>
                                    <td>{item.mid}</td>
                                    <td>{item.name}</td>
                                    <td>{item.mobile}</td>
                                    <td>{item.email}</td>
                                    <td>
                                        {item?.wallet_inamount ? (
                                            <span
                                                className="inline-flex items-center px-2 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md shadow-sm"
                                            >
                                                ₹ {item.wallet_inamount}
                                            </span>
                                        ) : (
                                            <span
                                                className="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-500 bg-gray-100 border border-gray-200 rounded-md">
                                                -
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        <span
                                            className={`px-1 py-0.5 rounded-md text-xs font-semibold
        ${item?.status === 1
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                                }`}
                                        >
                                            {item?.status === 1 ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex justify-center items-center gap-2">
                                            {permission?.some(
                                                (mod) =>
                                                    (mod.module_id === 13 &&
                                                        mod.permissions?.some((perm) => perm.permission_id === 51)) ||
                                                    (mod.module_id === 10 &&
                                                        mod.permissions?.some((perm) => perm.permission_id === 39))
                                            ) && (
                                                    <button
                                                        className="text-xs text-white bg-blue-500 font-semibold px-2 py-1.5 rounded-md cursor-pointer"
                                                        onClick={() => handlePopup(item)}
                                                    >
                                                        <span className="block text-xs text-white">Upload</span>
                                                    </button>
                                                )}
                                            {permission?.some(
                                                (mod) =>
                                                    (mod.module_id === 13 &&
                                                        mod.permissions?.some((perm) => perm.permission_id === 49)) ||
                                                    (mod.module_id === 37 &&
                                                        mod.permissions?.some((perm) => perm.permission_id === 39))
                                            ) && (
                                            <button onClick={item.path} className="text-xs text-white bg-blue-500 font-semibold px-2 py-1 rounded-md cursor-pointer">
                                               <a
  href={`http://13.232.223.253${item.path}`}
  target="_blank"
  rel="noopener noreferrer"
  className="text-xs text-white bg-blue-500 font-semibold px-2 py-0.5 rounded-md cursor-pointer inline-block"
>
  View
</a>
                                            </button>
                                            )}
                                        </div>

                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center">No Data Found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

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

            {/* GST POPUP */}
            <div className={`user__popupContainer ${popup ? "open" : ""} flex overflow-auto justify-center`}>
                <div className='user__popup overflow-auto bg-white px-5 py-7'>
                    <div className="flex justify-between mb-4">
                        <span>Add GST</span>
                        <IoCloseSharp onClick={() => setPopup(false)} />
                    </div>

                    <form onSubmit={handleSubmit}>
                        <input
                            placeholder="GST Number"
                            value={formData.gst}
                            onChange={(e) => {
                                setFormData({ gst: e.target.value });
                                setFormDataError({});
                            }}
                            className="popup__input px-4"
                        />

                        {formDataError?.gst && (
                            <p className="text-red-500 text-xs mt-1">
                                {formDataError.gst}
                            </p>
                        )}


                        <div className="fileUploadBox mt-5">
                            <input
                                type="file"
                                id="gstFile"
                                accept=".png,.jpg,.jpeg"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (!file) return;

                                    setModuleIcon(file);
                                    setIconPreview(URL.createObjectURL(file));
                                    setIconFileName(file.name);
                                }}
                            />

                            <label htmlFor="gstFile" className="fileUploadBtn">
                                Choose GST File
                            </label>

                            {iconFileName && (
                                <div className="fileInfo">
                                    <span className="fileName">{iconFileName}</span>
                                    <span className="fileType">Image</span>
                                </div>
                            )}

                            {iconPreview && (
                                <div className="previewBox">
                                    <img src={iconPreview} alt="GST Preview" />
                                </div>
                            )}
                        </div>


                        <div className='mt-10 sticky bottom-2'>
                            <button type="submit" className='submit__btn w-full h-12'>  {submitLoading ? (
                                <div className='cursor-not-allowed'>
                                    <span className="btnLoader cursor-not-allowed"></span>
                                    Submitting...
                                </div>
                            ) : (
                                "Submit"
                            )}</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default MerchantLists;
