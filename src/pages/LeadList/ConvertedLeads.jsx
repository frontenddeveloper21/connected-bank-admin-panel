import React, { useEffect, useState } from 'react';
import { FaPhoneAlt } from 'react-icons/fa';
import { GoDotFill } from 'react-icons/go';
import { HiOutlineMailOpen } from 'react-icons/hi';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import { FiSearch } from 'react-icons/fi';
import { gettelemetry } from '../../utilities/Api.config';
import { decrypt, encyrpt } from '../../utilities/CryptoTwo';
import { marketingLeadList } from '../../utilities/axios';
import { leadListSuccess } from '../marketing/MarketingSlice';
import LoaderWrapper from '../../component/loader/LoaderWrapper';

const ConvertedLeads = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [mainSelection, setMainSelection] = useState(null);
  const [loader, setLoader] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10;
  const [searchQuery, setSearchQuery] = useState('');

  const token = useSelector((state) => state.login?.login?.token);
  const userId = useSelector((state) => state.login?.login?.user_id);
  const userList = useSelector((state) => state.marketing?.leadList);
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);

  const fetchSupportUsersList = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
      page: currentPage,
      size: itemsPerPage,
      search: String(searchQuery) || '',
      // userid: userId,
      status: 2
    };

    if (
      mainSelection !== null &&
      mainSelection !== undefined &&
      mainSelection.value !== undefined
    ) {
      params.status = mainSelection.value;
    }

    console.log('params before stringify', params);

    const queryString = new URLSearchParams(
      Object.entries(params).reduce((acc, [key, val]) => {
        acc[key] = String(val);
        return acc;
      }, {})
    ).toString();

    const url = `?${queryString}`;
    console.log('Final URL:', url);

    try {
      setLoader(true);

      const data = { telemetry: telemetryObj };

      const encryptedData = encyrpt(JSON.stringify(data));
      const bodyData = { data: encryptedData };

      const response = await marketingLeadList(url, token, navigate, bodyData);
      console.log(response);
      const decryptData = decrypt(response?.data?.data);
      const userData = JSON.parse(decryptData);
      console.log('User data:', userData);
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

  return (
    <div className=''>
      <div className='flex justify-between items-center'>
        <span className='tableHeader__title text-black block'>Converted Leads</span>
        <div className='search__container flex items-center px-4'>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type='search'
            placeholder='Search here...'
          />
          <button onClick={fetchSupportUsersList} style={{ color: '#0A84FF' }}>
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
            ) : userList?.length > 0 ? (
              userList.map((item, index) => (
                <tr key={item?.id}>
                  <td>{currentPage * itemsPerPage + (index + 1)}</td>
                  <td>{dayjs(item?.createdAt).format('YYYY-MM-DD HH:mm:ss')}</td>
                  <td>{item?.name}</td>
                  <td>{item?.email}</td>
                  <td>{item?.mobile || '-'}</td>
                  <td>{item?.state}</td>
                  <td>{item?.assignedBy?.name}</td>
                  <td>
                    {item?.assignedBy?.leadrole === 3 && (
                      <span className='text-center gap-x-2'>Manager</span>
                    )}
                    {item?.assignedBy?.leadrole === 2 && (
                      <span className='text-center gap-x-2'>Team Lead</span>
                    )}
                    {item?.assignedBy?.leadrole === 1 && (
                      <span className='text-center gap-x-2'>Executive</span>
                    )}
                  </td>
                  <td>
                    {item?.status === 3 && (
                      <span className='text-amber-500 flex items-center gap-x-2'>
                        <GoDotFill /> In Progress
                      </span>
                    )}
                    {item?.status === 2 && (
                      <span className='text-green-500 flex items-center gap-x-2'>
                        <GoDotFill /> Completed
                      </span>
                    )}
                    {item?.status === 1 && (
                      <span className='table__reject flex items-center gap-x-2'>
                        <GoDotFill /> Follow Up
                      </span>
                    )}
                    {item?.status === 0 && (
                      <span className='flex items-center gap-x-2'>
                        <GoDotFill /> Not Started
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan='10' className='text-center py-4 text-white'>
                  No Data
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className='flex justify-center mt-5'>
        <ReactPaginate
          breakLabel='...'
          breakClassName='text-white'
          nextLabel={<MdKeyboardDoubleArrowRight />}
          previousLabel={<MdKeyboardDoubleArrowLeft />}
          pageRangeDisplayed={2}
          marginPagesDisplayed={2}
          pageCount={totalPages}
          onPageChange={(selected) => setCurrentPage(selected.selected)}
          nextClassName='MdKeyboardDoubleArrowLeft__contest'
          previousClassName='MdKeyboardDoubleArrowLeft__contest'
          containerClassName='flex items-center gap-x-3'
          activeClassName='numPage__active'
          pageLinkClassName='pagination__link'
        />
      </div>
    </div>
  );
};

export default ConvertedLeads;
