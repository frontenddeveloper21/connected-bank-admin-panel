import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { axisBeneListSuccess } from './AxisSlice';
import { decrypt, encyrpt } from '../../utilities/CryptoTwo';
import { gettelemetry } from '../../utilities/Api.config';
import { axisBeneList } from '../../utilities/axios';
import dayjs from 'dayjs';
import { Dot } from 'lucide-react';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { AiOutlineClose } from 'react-icons/ai';
import { FiSearch } from 'react-icons/fi';

const AxisBeneficiary = () => {
    const [loader, setLoader] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const token = useSelector((state) => state.login?.login?.token);

    const axisBeneListt = useSelector(state => state.axis.axisBeneList);

    const itemsPerPage = 10;
    const [mainSelection, setMainSelection] = useState(null);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const fetchBeneList = async () => {
        const telemetryObj = await gettelemetry();
        const params = {
            page: currentPage * itemsPerPage,
            size: itemsPerPage,
            Search: String(searchQuery),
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

            const encryptedData = encyrpt(JSON.stringify(data));
            const bodyData = { data: encryptedData };
            const response = await axisBeneList(url, token, navigate, bodyData);
            const decryptData = decrypt(response?.data?.data);
            const userData = JSON.parse(decryptData);
            console.log("User data:", userData);
            const total = parseInt(userData?.totalCount) || 0;
            setTotalPages(Math.ceil(total / itemsPerPage));
            dispatch(axisBeneListSuccess(userData?.data));
            console.log("dispatch", userData?.data)
        } catch (error) {
            AxiosError(navigate, error);
        } finally {
            setLoader(false);
        }
    };

    useEffect(() => {
        if (token) fetchBeneList();
    }, [token, currentPage, mainSelection, searchQuery]);


    const handleClear = () => {
        setSearchQuery("");
        fetchBeneList({ token, page: currentPage, searchQuery });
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
        fetchBeneList({
            token,
            page: currentPage,
            searchQuery,
        });
        setCurrentPage(0)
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
            {/* <div className='flex'>
            <button className='add__btn px-4 py-2 ml-auto cursor-pointer' onClick={ handlePopup }>Add Lead</button>
        </div> */}

            <div className='flex justify-between items-center'>
                <div className='flex items-center justify-between px-1'>
                    <span className='tableHeader__title text-black block'>Beneficiary</span>
                </div>

                <div className="search__container flex items-center px-4">
                    <input
                        type="text"
                        placeholder="Search Beneficiary ID..."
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
                            <th>Bene ID</th>
                            <th>Date</th>
                            <th>Beneficiary Name</th>
                            <th>Account Number</th>
                            <th>IFSC Code</th>
                            <th>Bank Name</th>
                            <th>Branch</th>
                            <th>City</th>
                            <th>Mobile</th>
                            <th>Email</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loader ? (
                            <tr className='py-10'>
                                <td colSpan="12" className="text-center">
                                    <LoaderWrapper isLoading={loader} />
                                </td>
                            </tr>
                        ) : axisBeneListt?.length > 0 ? (
                            axisBeneListt.map((item, index) => (
                                <tr key={item?.id}>
                                    <td>{currentPage * itemsPerPage + (index + 1)}</td>
                                    <td>{item?.beneficiary_id} {item?.beneficiary_code}</td>
                                    <td>{dayjs(item?.created_at || "-").format("DD-MM-YYYY" || "-")}</td>
                                    <td>{item?.beneficiaryname} </td>
                                    <td>{item?.account_number}</td>
                                    <td>{item?.ifsccode}</td>
                                    <td>{item?.bene_bankname} {item?.bankname}</td>
                                    <td>{item?.bankbranchname || "-"}</td>
                                    <td>{item?.bene_city}</td>
                                    <td>{item?.beneficiarymobile}</td>
                                    <td>{item?.beneficiaryemail || "-"}</td>
                                    <td className="flex justify-center">
                                        {item?.status === "1" ? (
                                            <div className="text-sm font-semibold text-green-600 py-1 px-3 flex justify-center items-center rounded-md">
                                                <Dot />
                                                <span>Active</span>
                                            </div>
                                        ) : (
                                            <span className="text-sm font-semibold text-red-600 py-1 px-3 flex items-center rounded-md">
                                                <Dot />
                                                <span>Inactive</span>
                                            </span>
                                        )}
                                    </td>

                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="12" className="text-center py-4">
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
                    breakClassName="text-black"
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
                    forcePage={currentPage}
                />
            </div>
        </div>
    )
}

export default AxisBeneficiary