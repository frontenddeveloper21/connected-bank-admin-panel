import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import LoaderWrapper from '../../component/loader/LoaderWrapper'
import { Switch } from 'antd'
import SpinLoader from '../../component/loader/SpinLoader'
import ButtonLoader from '../../component/loader/ButtonLoader'
import ReactPaginate from 'react-paginate'
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md'

const CanaraMerchants = () => {
    
  const merchant = useSelector((state) => state?.axis?.axisMerchantList)
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalCount, setTotalCount] = useState(0);
    const itemsPerPage = 10;
    const [loader, setLoader] = useState(false);
    const [statusLoader, setStatusLoader] = useState(false);
    const [updateKeyLoader, setUpdateKeyLoader] = useState(false);

  return (
    <div>
        <div className='tableList__container'>
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>MID</th>
              <th>Name</th>
              <th>Mobile Number</th>
              <th>Email</th>
              <th>Wallet Amount</th>
              <th>Status</th>
              <th>API Status</th>
              <th>Generate Key</th>
            </tr>
          </thead>
          <tbody>
            {loader ? (
              <tr className='py-10'>
                <td colSpan="12" className="text-center">
                  <LoaderWrapper isLoading={loader} />
                </td>
              </tr>
            ) : merchant?.length > 0 ? (
              merchant.map((item, index) => (
                <tr key={index}>
                  <td>{currentPage * itemsPerPage + (index + 1)}</td>
                  <td> {item?.mid} </td>
                  <td>{item?.name}</td>
                  <td>{item?.mobile}</td>
                  <td> {item?.email} </td>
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
                  <td className='align-middle'>
                    <span className='flex items-center justify-center gap-2'>
                      <Switch
                        checkedChildren="on"
                        unCheckedChildren="off"
                        onChange={() => handleStatusUpdate(item)}
                        checked={item?.status === 1}
                      />
                      {statusLoader === item?.mid && <SpinLoader />}
                    </span>
                  </td>
                  <td className='align-middle'>
                    <span className='flex items-center justify-center gap-2'>
                      <Switch
                        checkedChildren="on"
                        unCheckedChildren="off"
                        onChange={() => updateGenerateKey(item)}
                        checked={item?.api_status === 1}
                      />
                      {updateKeyLoader === item?.mid && <SpinLoader />}
                    </span>
                  </td>
                  <td className='grid place-content-center'>
                    {item?.api_key_status === 0 ? <button className='text-xs bg-[#0A84FF] cursor-pointer grid place-content-center w-[100px] h-8 rounded-lg text-white font-medium tracking-[1px] border-none outline-none' > {loader === item?.mid ?
                      <ButtonLoader />
                      : <span className='text-white text-xs'>Generate</span>} </button> : <button className='text-xs bg-[rgba(245,126,119,0.16)] cursor-pointer grid place-content-center w-[100px] h-8 rounded-lg text-[#CC5F5F] font-medium tracking-[1px] border-none outline-none'> {loader === item?.mid ?
                        <ButtonLoader /> : <span className='text-[#CC5F5F] text-xs'>Degenerate</span>} </button>}
                  </td>
                  
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={12} className='text-center'>No Data Found</td>
              </tr>
            )
            }
          </tbody>
        </table>
      </div>
      <div className='flex text-black justify-center mt-5'>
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
          forcePage={currentPage}
        />
      </div>
    </div>
  )
}

export default CanaraMerchants