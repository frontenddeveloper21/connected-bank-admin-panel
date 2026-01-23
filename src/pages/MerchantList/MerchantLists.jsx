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
import { axisMerchantList, fetchUTIupdate, insertApi, updateUTIupdate } from '../../utilities/axios';
import { axisMerchantListSuccess } from '../AxisConnected/AxisSlice';
import { AxiosError } from '../../utilities/SessionExpiry';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import "../style/popup.css"
import axios from 'axios';


const extractGstFiles = (rows = []) => {
    return rows.flatMap(row => {
        const files = [];

        if (row.gst_file_path_accounts) {
            files.push({
                path: row.gst_file_path_accounts,
                dept: "Accounts"
            });
        }

        if (row.gst_file_path_support) {
            files.push({
                path: row.gst_file_path_support,
                dept: "Support"
            });
        }

        if (row.gst_file_path_compliance) {
            files.push({
                path: row.gst_file_path_compliance,
                dept: "Compliance"
            });
        }

        if (row.gst_file_path_user) {
            files.push({
                path: row.gst_file_path_user,
                dept: "User"
            });
        }

        return files;
    });
};

const MerchantLists = ({ rows }) => {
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
    const [gstPaths, setGstPaths] = useState([]);
    const [showGstViewer, setShowGstViewer] = useState(false);
    const [selectedGst, setSelectedGst] = useState(null);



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
            const form = new FormData();

            form.append("gst_file", moduleIcon);
            form.append("mid", String(selectedMerchant?.mid));
            form.append("token", token);

            const res = await axios.post(
                "https://uat-workdesk.haoda-group.com/api/v1/uploadgstaccount", form,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }

            );
            console.log(res)
            const result = JSON.parse(decryptLocal(res?.data?.data));
            console.log(result)

            if (result.statuscode === 200) {
                ToastSuccess(result.message)
                setPopup(!popup);
                setModuleIcon(null);
                setIconPreview(null);
                setIconFileName("");
            } else {
                ToastError("Image upload failed");
            }
        } catch {
            ToastError("Image upload error");
        }
    };


    const getGstFile = async (item) => {
        try {
            const requestData = {
                Dname: "merchant_pay",
                Tname: "merchants_kyc",
                Cname: [
                    "gst_file_path_accounts",
                    "gst_file_path_compliance",
                    "gst_file_path_support",
                    "gst_file_path_user", "mid"
                ],
                Where: [{
                    column: "mid",
                    operator: "=",
                    value: String(item?.mid)
                }],
                Limit: "1"
            };
            console.log(requestData)
            const payload = { data: encryptLocal(JSON.stringify(requestData)) };
            const res = await fetchUTIupdate(payload, token, navigate);
            const result = JSON.parse(decryptLocal(res?.data?.data));
            console.log(result)

            const rows = result.slice(1);

            const paths = rows.flatMap(row =>
                [
                    row.gst_file_path_accounts,
                    row.gst_file_path_support,
                    row.gst_file_path_compliance,
                    row.gst_file_path_user
                ].filter(Boolean)
            );

            const files = rows.flatMap(row => {
                const arr = [];

                if (row.gst_file_path_accounts) {
                    arr.push({
                        path: row.gst_file_path_accounts,
                        dept: "Accounts"
                    });
                }

                if (row.gst_file_path_support) {
                    arr.push({
                        path: row.gst_file_path_support,
                        dept: "Support"
                    });
                }

                if (row.gst_file_path_compliance) {
                    arr.push({
                        path: row.gst_file_path_compliance,
                        dept: "Compliance"
                    });
                }

                if (row.gst_file_path_user) {
                    arr.push({
                        path: row.gst_file_path_user,
                        dept: "User"
                    });
                }

                return arr;
            });

            console.log("FINAL FILES =>", files);
            openGstWindow(files);

            console.log("FINAL GST PATHS =>", paths);

            if (!paths.length) {
                ToastError("No GST files uploaded");
                return;
            }

            // openGstWindow(paths);

        } catch (err) {
            console.error(err);
            ToastError("Unable to fetch GST file");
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
    useEffect(() => {
        console.log("GST PATHS =>", gstPaths);

        gstPaths.forEach((p) => {
            console.log(
                "FULL IMG URL =>",
                `https://uat-workdesk.haoda-group.com/${p}`
            );
        });
    }, [gstPaths]);


    const handleSubmit = async (e) => {
        e.preventDefault();

        // FILE CHECK
        if (!moduleIcon) {
            ToastError("GST file required");
            return;
        }

        try {
            setSubmitLoading(true);
            await imageUpload();
        } catch (err) {
            ToastError("Submission failed");
        } finally {
            setSubmitLoading(false); // loader OFF
        }
    };

    // const openGstWindow = (paths = []) => {
    //     if (!paths.length) {
    //         ToastError("No GST files available");
    //         return;
    //     }
    //     setGstPaths(paths);
    //     setSelectedGst(null); // grid view
    //     setShowGstViewer(true);
    // };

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
                                            {/* {permission?.some(
                                                (mod) =>
                                                    (mod.module_id === 13 &&
                                                        mod.permissions?.some((perm) => perm.permission_id === 49)) ||
                                                    (mod.module_id === 37 &&
                                                        mod.permissions?.some((perm) => perm.permission_id === 39))
                                            ) && ( */}
                                            <button
                                                onClick={() => getGstFile(item)}
                                                className="text-xs text-white bg-blue-500 font-semibold px-2 py-1 rounded-md cursor-pointer"
                                            >
                                                <span className='text-white text-xs'>View</span>
                                            </button>

                                            {/* )} */}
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

                    <form onSubmit={handleSubmit} className="max-w-md mx-auto bg-white p-6 rounded-2xl shadow-lg border border-gray-200">

                        {/* File Upload Section */}
                        <div className="fileUploadBox mt-5">
                            {/* <input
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
                            /> */}
                            <input
                                type="file"
                                id="gstFile"
                                accept=".png,.jpg,.jpeg,.pdf"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (!file) return;

                                    setModuleIcon(file);
                                    setIconFileName(file.name);

                                    // Preview only for images
                                    if (file.type.startsWith("image/")) {
                                        setIconPreview(URL.createObjectURL(file));
                                    } else {
                                        setIconPreview(null); // PDF preview off
                                    }
                                }}
                            />

                            <label
                                htmlFor="gstFile"
                                className="fileUploadBtn flex items-center justify-center cursor-pointer rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 transition p-5 text-gray-600 font-medium"
                            >
                                <div className='flex items-center'>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 12v8m0-8l-3 3m3-3l3 3M12 4v8" />
                                    </svg>
                                    <span>Choose GST File</span>
                                </div>
                            </label>

                            {/* File Info */}
                            {/* {iconFileName && (
                                <div className="fileInfo mt-3 flex items-center justify-between bg-gray-100 p-3 rounded-lg">
                                    <span className="fileName text-gray-700 font-medium truncate">{iconFileName}</span>
                                    <span className="fileType text-sm text-gray-500">Image</span>
                                </div>
                            )} */}
                            {iconFileName && (
                                <div className="fileInfo mt-3 flex items-center justify-between bg-gray-100 p-3 rounded-lg">
                                    <span className="fileName text-gray-700 font-medium truncate">
                                        {iconFileName}
                                    </span>
                                    <span className="fileType text-sm text-gray-500">
                                        {iconFileName.endsWith(".pdf") ? "PDF" : "Image"}
                                    </span>
                                </div>
                            )}


                            {/* Preview Box */}

                            {iconPreview && (
                                <div className="previewBox mt-4 flex justify-center">
                                    <img
                                        src={iconPreview}
                                        alt="GST Preview"
                                        className="h-40 w-auto rounded-xl border border-gray-200 object-contain shadow-sm"
                                    />
                                </div>
                            )}

                        </div>

                        {/* Submit Button */}
                        <div className="mt-10 sticky bottom-2">
                            <button
                                type="submit"
                                className="submit__btn w-full h-12 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition flex items-center justify-center"
                                disabled={submitLoading}
                            >
                                {submitLoading ? (
                                    <div className="flex items-center gap-2">
                                        <span className="btnLoader w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                        Submitting...
                                    </div>
                                ) : (
                                    "Submit"
                                )}
                            </button>
                        </div>

                    </form>

                </div>
            </div>

            {showGstViewer && (
                <div className="gst-modal">
                    <div className="gst-content">

                        <button
                            className="close-btn"
                            onClick={() => setShowGstViewer(false)}
                        >
                            ✕
                        </button>


                        {!selectedGst && (
                            <div className="grid">
                                {gstPaths.map((file, i) => (
                                    <div
                                        key={i}
                                        className="image-container"
                                        onClick={() => setSelectedGst(file)}
                                    >
                                        <span className="dept-badge">
                                            {file.dept}
                                        </span>

                                        {file.path.endsWith(".pdf") ? (
                                            <div className="pdf-box">
                                                📄 PDF
                                            </div>
                                        ) : (
                                            <img
                                                src={`https://uat-workdesk.haoda-group.com/${file.path}`}
                                                alt="GST"
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {selectedGst && (
                            <div className="single-view">
                                <button
                                    className="back-btn"
                                    onClick={() => setSelectedGst(null)}
                                >
                                    ← Back
                                </button>

                                <h4>
                                    Uploaded from: {selectedGst.dept}
                                </h4>

                                {selectedGst.path.endsWith(".pdf") ? (
                                    <iframe
                                        src={`https://uat-workdesk.haoda-group.com/${selectedGst.path}`}
                                        title="GST PDF"
                                        width="100%"
                                        height="500px"
                                    />
                                ) : (
                                    <img
                                        src={`https://uat-workdesk.haoda-group.com/${selectedGst.path}`}
                                        alt="GST"
                                        className="full-img"
                                    />
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
};

export default MerchantLists;

const openGstWindow = (files = []) => {
    if (!files.length) return alert("No GST files available");

    const html = `
    <html>
    <head>
        <style>
            body { font-family: Arial; background:#f4f4f4; padding:15px }
            #gridView { display:flex; flex-wrap:wrap; gap:10px }
            .image-container {
                width:45%;
                background:#fff;
                padding:10px;
                border-radius:8px;
                position:relative;
                cursor:pointer;
            }
            .dept {
                position:absolute;
                top:8px;
                left:8px;
                background:#000;
                color:#fff;
                padding:4px 10px;
                font-size:12px;
                border-radius:12px;
            }
            img, iframe { width:100%; border-radius:6px; height:200px; }
            #singleView { display:none; text-align:center }
            #singleView img, #singleView iframe { max-width:95%; max-height:80vh; height:auto; }
            .back-btn { margin-bottom:15px; padding:8px 16px; background:#2f8f9d; color:#fff; border:none; border-radius:5px; cursor:pointer; }
        </style>
    </head>
    <body>

    <div id="gridView">
        ${files.map(f => {
        const ext = f.path.split('.').pop().toLowerCase();
        let content = '';
        if (['png', 'jpg', 'jpeg', 'gif'].includes(ext)) {
            content = `<img src="https://uat-workdesk.haoda-group.com/${f.path}" />`;
        } else if (ext === 'pdf') {
            content = `<iframe src="https://uat-workdesk.haoda-group.com/${f.path}" frameborder="0"></iframe>`;
        } else {
            content = `<span>Cannot preview this file</span>`;
        }
        return `
                <div class="image-container" onclick="showSingle('${f.path}')">
                    <div class="dept">${f.dept}</div>
                    ${content}
                </div>
            `;
    }).join('')}
    </div>

    <div id="singleView">
        <button class="back-btn" onclick="backToGrid()">← Back</button><br/><br/>
        <div id="singleContent"></div>
    </div>

    <script>
        const gridView = document.getElementById('gridView');
        const singleView = document.getElementById('singleView');
        const singleContent = document.getElementById('singleContent');

        function showSingle(path) {
            const ext = path.split('.').pop().toLowerCase();
            let content = '';
            if(['png','jpg','jpeg','gif'].includes(ext)) {
                content = '<img src="https://uat-workdesk.haoda-group.com/' + path + '" />';
            } else if(ext === 'pdf') {
                content = '<iframe src="https://uat-workdesk.haoda-group.com/' + path + '" frameborder="0"></iframe>';
            } else {
                content = '<span>Cannot preview this file</span>';
            }

            singleContent.innerHTML = content;
            gridView.style.display = 'none';
            singleView.style.display = 'block';
        }

        function backToGrid() {
            singleView.style.display = 'none';
            gridView.style.display = 'flex';
            singleContent.innerHTML = '';
        }
    </script>

    </body>
    </html>
    `;

    const win = window.open("", "gstWindow", "width=900,height=700,scrollbars=yes,resizable=yes");
    if (win) {
        win.document.write(html);
        win.document.close();
    } else {
        alert("Popup blocked!");
    }
};
