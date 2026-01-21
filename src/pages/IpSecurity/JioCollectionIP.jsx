import React, { useEffect, useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchJioIpList, fetchJioUpdateIp } from '../../utilities/axios';
import { jioIpListSuccess } from './IpSecuritySlice';
import { ToastSuccess } from '../../utilities/toast';
import DeleteModal from './Modal/DeleteModal';
import SuccessModal from './Modal/SuccessModal';


const JioCollectionIp = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const token = useSelector((state) => state.login?.login?.token);
    const [approveOpen, setApproveOpen] = useState(false)
    const JioIpList = useSelector((state) => state.ipSecurity?.jioIpListing);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [selectedIp, setSelectedIp] = useState({ status: "", ip: "" });
    const jioIpListing = useSelector((state) =>
        state.ipSecurity.jioIpListing
          ? state.ipSecurity.jioIpListing
          ?.slice(2)
          : []
    );
       useEffect(() => {
          if (token ) {
            fetchJioIp({ token });
          }
        }, [token]);
      
        const fetchJioIp = async ({ token}) => {
          try {
            const response = await fetchJioIpList(
              {
                page: 0,
              },
              token,
              navigate
            );
      
            if (response && Array.isArray(response)) {
              dispatch(jioIpListSuccess(response));
              console.log('fund history is', response);
            } else {
              dispatch(jioIpListSuccess([]));
            }
          } catch (error) {
            dispatch(jioIpListSuccess([]));
            console.error(error);
          }
        };

          const openDeleteModal = (status, ip) => {
            setIsDeleteModalOpen(true);
            setSelectedIp({ status, ip });
          };
          const closeDeleteModal = () => {
            setIsDeleteModalOpen(false);
            setSelectedIp({ status: "", ip: "" });
          };
        
          const openSuccessModal = (status, ip) => {
            setIsSuccessModalOpen(true);
            setSelectedIp({ status, ip });
          };
          const closeSuccessModal = () => {
            setIsSuccessModalOpen(false);
            setSelectedIp({ status: "", ip: "" });
          };

          const updateJioIpAddress = async ({ token, ip, status }) => {
              try {
                // setLoader(true);
                const response = await fetchJioUpdateIp(
                  {
                    ip,
                    status,
                    description: "text",
                  },
                  token,
                  navigate
                );
                if (response && Array.isArray(response)) {
                  const message = response?.length > 1 && response[1]?.description;
                  ToastSuccess(message);
                  fetchJioIp({ token });
                }
              } catch (error) {
                console.error(error);
              } finally {
                // setLoader(false);
              }
            };
        
          const handleRemoveIp = async () => {
            await updateJioIpAddress({
              token,
              status: selectedIp?.status,
              ip: selectedIp?.ip,
              description: "text"
            });
          };
        
          const handleApproveIp = async () => {
            await updateJioIpAddress({
              token,
              status: selectedIp?.status,
              ip: selectedIp?.ip,
              description: "text"
            });
          };
  return (
    <div>

       <div className='tables__viewContainer mt-5'>
               <div className='tableHeader__section flex items-center justify-between'>
                   <span className='tableHeader__title font-semibold block'>Jio IP Whitelist</span>
                   <div>
                       <div className='search__container flex items-center px-4'>
                           <input type='search' placeholder='Search here...' />
                           <button style={{color: "#000"}}><FiSearch /></button>
                       </div>
                   </div>
               </div>
               <div className='tableList__container mt-16'>
       
                           <table className=''>
                               <thead>
                                   <tr>
                                       <th>S.no</th>
                                       <th>MID</th>
                                       <th>Business Name</th>
                                       <th>IP</th>
                                       <th>Created At</th>
                                       <th>Status</th>
                                       <th>Action</th>
                                   </tr>
                               </thead>
                               <tbody>
              {JioIpList?.length > 0 ? (
                JioIpList?.slice(1).map((item, index) => (
                  <tr key={index}>
                    <td> { index + 1}</td>
                    <td>{item?.Mid}</td>
                    <td>{item?.business_name}</td>
                    <td>{item?.IP}</td>
                    <td>{item?.created_at}</td>
                    <td>
                            { item?.status === "0" && <span className='pending'>Pending</span> }
                            { item?.status === "1" && <span className='approved'>Approved</span> }
                            { item?.status === "2" && <span className='reject'>Rejected</span> }
                    </td>
                     <td>
                     {item?.status === "0" && (
                        <div>
                          <button
                            className="w-full bg-green-500 px-3 py-1 rounded text-white mb-1"
                            onClick={() => openSuccessModal("1", item?.IP)}
                          >
                            Approve
                          </button>
                        </div>
                      )}

                      {item?.status === "1" && (
                        <div>
                          <button
                            className="w-full bg-red-500 px-3 py-1 rounded text-white mb-1"
                            onClick={() => openDeleteModal("3", item?.IP)}
                          >
                            Block
                          </button>
                        </div>
                      )}

                      {item?.status === "1" && (
                        <div>
                          <button
                            className="w-full bg-rose-500 px-3 py-1 rounded text-white"
                            onClick={() => openDeleteModal("2", item?.IP)}
                          >
                            Remove
                          </button>
                        </div>
                      )}
                     </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan='10' className='text-center py-4'>
                    No Data Found
                  </td>
                </tr>
              )}
            </tbody>
                           </table>
                       </div>
                       <DeleteModal
        isOpen={isDeleteModalOpen}
        closeModal={closeDeleteModal}
        title={
          selectedIp?.status === "3"
            ? "Block IP"
            : selectedIp?.status === "2" && "Remove IP"
        }
        message={`Are you sure you want to ${
          selectedIp?.status === "2"
            ? "remove"
            : selectedIp?.status === "3" && "block"
        } IP?. This action cannot be undone.`}
        confirmButtonText={
          selectedIp?.status === "3"
            ? "Block"
            : selectedIp?.status === "2" && "Remove"
        }
        onConfirm={handleRemoveIp}
      />

                       <SuccessModal
        isOpen={isSuccessModalOpen}
        closeModal={closeSuccessModal}
        title={"Approve IP"}
        message={`Are you sure you want to approve IP?`}
        confirmButtonText={"Approve"}
        onConfirm={handleApproveIp}
      />
                  </div> 
    
    </div>
  )
}

export default JioCollectionIp