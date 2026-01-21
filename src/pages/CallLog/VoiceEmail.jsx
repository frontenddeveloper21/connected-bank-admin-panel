import React from 'react'
import { FaPhoneAlt } from 'react-icons/fa'
import { GoDotFill } from 'react-icons/go'
import { HiOutlineMailOpen } from 'react-icons/hi'

const VoiceEmail = () => {
  return (
    <div className='tableList__container'>
                          <table>
                              <thead>
                                  <tr>
                                      <th>Customer ID</th>
                                      <th>Company Name</th>
                                      <th>Lead Name</th>
                                      <th>Email</th>
                                      <th>Phone Number</th>
                                      {/* <th>Source</th> */}
                                      {/* <th>Assigned By</th>
                                      <th>Assign Name</th> */}
                                      <th>Status</th>
                                      <th>Voice Email Count</th>
                                  </tr>
                              </thead>
                              <tbody>
                                  <tr>
                                      <td>1</td>
                                      <td>00/00/0000</td>
                                      <td>Santhosh Kumar</td>
                                      <td>
                                          <span className='flex items-center gap-2'><span className='text-xl text-[#0A84FF]'> <HiOutlineMailOpen /> </span> ******@gmail.com</span>
                                      </td>
                                      <td>
                                          <span className='flex items-center gap-2'><span className='text-lg text-[#0A84FF]'> <FaPhoneAlt /> </span> *******56 </span>
                                      </td>                        
                                      {/* <td>
                                          <span className='border border-[#FF6700] rounded-md px-3 py-1'>FaceBook</span>
                                      </td> */}
                                      {/* <td>Prabhu</td>
                                      <td>Sasi</td> */}
                                      <td>
                                         <span className="table__reject flex items-center gap-x-2"> <GoDotFill /> Follow Up </span>
                                      </td>
                                      <td>5</td>
                                  </tr>
                                  <tr>
                                      <td>2</td>
                                      <td>00/00/0000</td>
                                      <td>Santhosh Kumar</td>
                                      <td>
                                          <span className='flex items-center gap-2'><span className='text-xl text-[#0A84FF]'> <HiOutlineMailOpen /> </span> ******@gmail.com</span>
                                      </td>
                                      <td>
                                          <span className='flex items-center gap-2'><span className='text-lg text-[#0A84FF]'> <FaPhoneAlt /> </span> *******56 </span>
                                      </td>                         
                                      {/* <td>
                                          <span className='border border-[#FF6700] rounded-md px-3 py-1'>FaceBook</span>
                                      </td> */}
                                      {/* <td>Prabhu</td>
                                      <td>Sasi</td> */}
                                      <td>
                                         <span className="table__active flex items-center gap-x-2"> <GoDotFill /> Completed </span>
                                      </td>
                                      <td>5</td>
                                  </tr>
                              </tbody>
                          </table>
                      </div>
  )
}

export default VoiceEmail