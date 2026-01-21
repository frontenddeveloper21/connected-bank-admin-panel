
import React from "react";

const PersonalKYC = ({ data, kycStatus }) => {
  const tableDataPrivate = [
    { label: "Business Type", value: data?.business_type || "-" },
    { label: "Aadhar Number", value: data?.aadhar_number || "-" },
    { label: "GST Number", value: data?.gst_number || "-" },
    { label: "PAN Number", value: data?.individual_pan || "-" },
    { label: "Company PAN", value: data?.company_pan || "-" },
    { label: "TAN Number", value: data?.tan_number || "-" },
    { label: "CIN Number", value: data?.cin_number || "-" },
    { label: "ID Proof", value: data?.id_proof || "-" },
    {
      label: "Aadhar File",
      value: data?.aadhar_file ? (
        <div className="flex gap-2" >
         <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
           View
        </a>
        <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
        View
     </a>
         <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
         View
      </a>
       </div>
      ) : (
        "-"
      ),
    },
    {
      label: "Aadhar Front Image",
      value: data?.aadhar_front_image ? (
        <div className="flex gap-2" >
         <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
           View
        </a>
        <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
        View
     </a>
     <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
     View
  </a>
       </div>
      ) : (
        "-"
      ),
    },
    {
      label: "Aadhar Back Image",
      value: data?.aadhar_back_image ? (
        <div className="flex gap-2" >
         <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
           View
        </a>
        <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
        View
     </a>
     <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
     View
  </a>
       </div>
      ) : (
        "-"
      ),
    },
    {
      label: "GST File",
      value: data?.gst_file ? (
        <div className="flex gap-2" >
         
          <a
            className="view_btn"
            href={`https://uat-clone.payhaoda.com/${data.gst_file}`}
            download
          >
            Download
          </a>
          <a
            className="view_btn"
            href={`https://merchant.mypayhaoda.com/${data.gst_file}`}
            download
          >
            Download
          </a>
          <a
            className="view_btn"
            href={`https://merchant-api.mypayhaoda.com/${data.gst_file}`}
            download
          >
            Download
          </a>
        </div>
      ) : (
        "-"
      )
    },
    {
      label: "Company PAN Image",
      value: data?.company_pan_image ? (
        <div className="flex gap-2" >
         <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.company_pan_image}`} target="_blank" rel="noopener noreferrer">
           View
        </a>
        <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.company_pan_image}`} target="_blank" rel="noopener noreferrer">
        View
     </a>
     <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.company_pan_image}`} target="_blank" rel="noopener noreferrer">
     View
  </a>
       </div>
      ) : (
        "-"
      ),
    },
    {
      label: "Individual PAN Image",
      value: data?.individual_pan_image ? (
        <div className="flex gap-2" >
         <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
        View
      </a>
      <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
    <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
       </div>
      ) : (
        "-"
      ),
    },
    {
      label: "moa aoa image",
      value: data?.moa_aoa_image ? (
        <div className="flex gap-2" >
         <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.moa_aoa_image}`} target="_blank" rel="noopener noreferrer">
        View
      </a>
       <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.moa_aoa_image}`} target="_blank" rel="noopener noreferrer">
       View
     </a>
      <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.moa_aoa_image}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
       </div>
      ) : (
        "-"
      ),
    },
    {
      label: "aoa Image",
      value: data?.aoa_image ? (
        <div className="flex gap-2" >
         <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aoa_image}`} target="_blank" rel="noopener noreferrer">
        View
      </a>
      <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aoa_image}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
    <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aoa_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
       </div>
      ) : (
        "-"
      ),
    },
    {
      label: "Canceled Cheque",
      value: data?.canceled_cheque ? (
        <div className="flex gap-2" >
          <a className='view_btn'  href={`https://uat-clone.payhaoda.com/${data.canceled_cheque}`}
        target="_blank" rel="noopener noreferrer">
          View
        </a>

<a className='view_btn'  href={`https://merchant.mypayhaoda.com/${data.canceled_cheque}`}
target="_blank" rel="noopener noreferrer">
  View
</a>
<a className='view_btn'  href={`https://merchant-api.mypayhaoda.com/${data.canceled_cheque}`}
        target="_blank" rel="noopener noreferrer">
          View
        </a>
        </div>
        
      ) : (
        "-"
      ),
    },
    {
      label: "CIN Image",
      value: data?.cin_image ? (
        <div className="flex gap-2" >
         <a className='view_btn'  href={`https://uat-clone.payhaoda.com/${data.cin_image}`}
        target="_blank" rel="noopener noreferrer">
          View
        </a>

<a className='view_btn'  href={`https://merchant.mypayhaoda.com/${data.cin_image}`}
target="_blank" rel="noopener noreferrer">
  View
</a>

<a className='view_btn'  href={`https://merchant-api.mypayhaoda.com/${data.cin_image}`}
        target="_blank" rel="noopener noreferrer">
          View
        </a>
       </div>
        
      ) : (
        "-"
      ),
    },
    {
      label: "ID Proof Image",
      value: data?.id_proof_image ? (
        <div className="flex gap-2" >
         <a className='view_btn'  href={`https://uat-clone.payhaoda.com/${data.id_proof_image}`}
        target="_blank" rel="noopener noreferrer">
          View
        </a>
         <a className='view_btn'  href={`https://merchant.mypayhaoda.com/${data.id_proof_image}`}
         target="_blank" rel="noopener noreferrer">
           View
         </a>
          <a className='view_btn'  href={`https://merchant-api.mypayhaoda.com/${data.id_proof_image}`}
          target="_blank" rel="noopener noreferrer">
            View
          </a>
       </div>
        
      ) : (
        "-"
      ),
    },
  ]
    
const tableDatapro = [
  { label: "Business Type", value: data?.business_type || "-" },
        { label: "GST Number", value: data?.gst_number || "-" },
        { label: "Registration Certificate Number", value: data?.reg_certificate || "-" },
        { label: "Aadhar Number", value: data?.aadhar_number || "-" },
        { label: "PAN Number", value: data?.individual_pan || "-" },
        { label: "Proprietorship PAN", value: data?.proprietorship_pan || "-" },
        { label: "Reg Certificate", value: data?.reg_certificate || "-" },
        { label: "ID Proof", value: data?.id_proof || "-" },
        {
          label: "Aadhar File",
          value: data?.aadhar_file ? (
            <div className="flex gap-2" >
             <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
          <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
          View
        </a>
        <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
        View
      </a>
           </div>
          ) : (
            "-"
          ),
        },
        {
          label: "Aadhar Front Image",
          value: data?.aadhar_front_image ? (
            <div className="flex gap-2" >
             <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
           <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
           View
         </a>
          <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
          View
        </a>
           </div>
          ) : (
            "-"
          ),
        },
        {
          label: "Aadhar Back Image",
          value: data?.aadhar_back_image ? (
            <div className="flex gap-2" >
              <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
           <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
           View
         </a>
          <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
          View
        </a>
            </div>
          ) : (
            "-"
          ),
        },
        {
          label: "GST File",
          value: data?.gst_file ? ( <div className="flex gap-3">
            <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
          <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
          <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
           </div>
          ) : (
            "-"
          ),
          
        },

        {
          label: "Individual PAN Image",
          value: data?.individual_pan_image ? (
            <div className="flex gap-2" >
              <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
          <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
          View
        </a>
        <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
        View
      </a>
          </div>
          ) : (
            "-"
          ),
        },
  
        {
          label: "Proprietorship PAN Image",
          value: data?.proprietorship_pan_image ? (
            <div className="flex gap-2" >
             <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.proprietorship_pan_image}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
          <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.proprietorship_pan_image}`} target="_blank" rel="noopener noreferrer">
          View
        </a>
         <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.proprietorship_pan_image}`} target="_blank" rel="noopener noreferrer">
         View
       </a>
           </div>
          ) : (
            "-"
          ),
        },
        {
          label: "ID Proof Image",
          value: data?.id_proof_image ? (
            <div className="flex gap-2" >
              <a className='view_btn'  href={`https://uat-clone.payhaoda.com/${data.id_proof_image}`}
            target="_blank" rel="noopener noreferrer">
              View
            </a>
             <a className='view_btn'  href={`https://merchant.mypayhaoda.com/${data.id_proof_image}`}
             target="_blank" rel="noopener noreferrer">
               View
             </a>
              <a className='view_btn'  href={`https://merchant-api.mypayhaoda.com/${data.id_proof_image}`}
              target="_blank" rel="noopener noreferrer">
                View
              </a>
            </div>
            
          ) : (
            "-"
          ),
        },
        {
          label: "Reg Certificate Image",
          value: data?.reg_certificate_image ? (
            <div className="flex gap-2" >
              <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.reg_certificate_image}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
          <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.reg_certificate_image}`} target="_blank" rel="noopener noreferrer">
          View
        </a>
        <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.reg_certificate_image}`} target="_blank" rel="noopener noreferrer">
        View
      </a>
            </div>
          ) : (
            "-"
          ),
        },
        {
          label: "Canceled Cheque",
          value: data?.canceled_cheque ? (
            <div className="flex gap-2" >
             <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
            View
          </a>
           <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
           View
         </a>
          <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
          View
        </a>
           </div>
          ) : (
            "-"
          ),
        },
];
    
const tableDataind = [
  { label: "Business Type", value: data?.business_type || "-" },
  { label: "ID Proof", value: data?.id_proof || "-" },
  {
    label: "PAN Image",
    value: data?.pan_image ? (
      <div className="flex gap-2" >
        <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.pan_image}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
    <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.pan_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
  <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.pan_image}`} target="_blank" rel="noopener noreferrer">
  View
</a>
      </div>
    ) : (
      "-"
    ),
  },
  { label: "Company Pan", value: data?.company_pan || "-" },
  {
    label: "Company PAN Image",
    value: data?.company_pan_image ? (
      <div className="flex gap-2" >
       <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.company_pan_image}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
    <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.company_pan_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
  <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.company_pan_image}`} target="_blank" rel="noopener noreferrer">
  View
</a>
     </div>
    ) : (
      "-"
    ),
  },
  { label: "Individual PAN", value: data?.individual_pan || "-" },
  {
    label: "Individual PAN Image",
    value: data?.individual_pan_image ? (
      <div className="flex gap-2" >
       <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
     <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
     View
   </a>
    <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
     </div>
    ) : (
      "-"
    ),
  },
  { label: "Aadhar Number", value: data?.aadhar_number || "-" },
  {
    label: "Aadhar file",
    value: data?.aadhar_file ? (
     <div className="flex gap-2" >
       <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
    <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
  <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
  View
</a>
     </div>
    ) : (
      "-"
    ),
  },
  { label: "Proprietorship Pan", value: data?.proprietorship_pan || "-" },
  {
    label: "GST file",
    value: data?.gst_file ? (
      <div className="flex gap-2" >
        <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
     View
   </a>
    <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
   <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
   View
 </a></div>
    ) : (
      "-"
    ),
  },
  {
    label: "Canceled Cheque",
    value: data?.canceled_cheque ? (
      <div className="flex gap-2" >
       <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
      View
    </a>

<a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
View
</a>

<a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
     </div>
    ) : (
      "-"
    ),
  },
  {
    label: "ID Proof Image",
    value: data?.id_proof_image ? (
      <div className="flex gap-2" >
        <a className='view_btn'  href={`https://uat-clone.payhaoda.com/${data.id_proof_image}`}
      target="_blank" rel="noopener noreferrer">
        View
      </a>
       <a className='view_btn'  href={`https://merchant.mypayhaoda.com/${data.id_proof_image}`}
       target="_blank" rel="noopener noreferrer">
         View
       </a>
        <a className='view_btn'  href={`https://merchant-api.mypayhaoda.com/${data.id_proof_image}`}
        target="_blank" rel="noopener noreferrer">
          View
        </a>
      </div>
      
    ) : (
      "-"
    ),
  },
];

    
const tableDatapart = [
  { label: "Business Type", value: data?.business_type || "-" },
  { label: "Aadhar Number", value: data?.aadhar_number || "-" },
  { label: "GST Number", value: data?.gst_number || "-" },
  { label: "Individual PAN", value: data?.individual_pan || "-" },
  { label: "ID Proof", value: data?.id_proof || "-" },
  {
    label: "Aadhar File",
    value: data?.aadhar_file ? (
      <div className="flex gap-2" >
       <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
     <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
     View
   </a>
    <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
     </div>

    ) : (
      "-"
    ),
  },
  {
    label: "Aadhar File",
    value: data?.aadhar_file ? (
      <div className="flex gap-2" >
        <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
         View
      </a>
      <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
      View
   </a>
   <a className='view_btn' href={`https://merchant-api.mypayhaoda.com//${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
   View
</a>
      </div>
    ) : (
      "-"
    ),
  },
  {
    label: "ID Proof Image",
    value: data?.id_proof_image ? (
      <div className="flex gap-2" >
       <a className='view_btn'  href={`https://uat-clone.payhaoda.com/${data.id_proof_image}`}
      target="_blank" rel="noopener noreferrer">
        View
      </a>

<a className='view_btn'  href={`https://merchant.mypayhaoda.com/${data.id_proof_image}`}
target="_blank" rel="noopener noreferrer">
  View
</a>

<a className='view_btn'  href={`https://merchant-api.mypayhaoda.com/${data.id_proof_image}`}
      target="_blank" rel="noopener noreferrer">
        View
      </a>
     </div>
      
    ) : (
      "-"
    ),
  },
  {
    label: "Aadhar Front Image",
    value: data?.aadhar_front_image ? (
      <div className="flex gap-2" >
        <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
         View
      </a>
      <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
      View
   </a>
   <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
   View
</a>
      </div>
    ) : (
      "-"
    ),
  },
  {
    label: "Aadhar Proof Back Image",
    value: data?.aadhar_back_image ? (
      <div className="flex gap-2" >
       <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
         View
      </a>
      <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
      View
   </a>
   <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
   View
</a>
     </div>
    ) : (
      "-"
    ),
  },
  {
    label: "GST File",
    value: data?.gst_file ? (
      <div className="flex gap-2" >
       <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
     <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
     View
   </a>
    <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
     </div>
    ) : (
      "-"
    ),
  },
  {
    label: "Individual PAN Image",
    value: data?.individual_pan_image ? (
      <div className="flex gap-2" >
       <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
    <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
  <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
  View
</a>
     </div>
    ) : (
      "-"
    ),
  },
  {
    label: "ID Proof Image",
    value: data?.id_proof_image ? (
      <div className="flex gap-2" >
       <a className='view_btn'  href={`https://uat-clone.payhaoda.com/${data.id_proof_image}`}
      target="_blank" rel="noopener noreferrer">
        View
      </a>

<a className='view_btn'  href={`https://merchant.mypayhaoda.com/${data.id_proof_image}`}
target="_blank" rel="noopener noreferrer">
  View
</a>
<a className='view_btn'  href={`https://merchant-api.mypayhaoda.com/${data.id_proof_image}`}
      target="_blank" rel="noopener noreferrer">
        View
      </a>
     </div>
      
    ) : (
      "-"
    ),
  },
  {
    label: "Partnership Deed",
    value: data?.canceled_cheque ? (
      <div className="flex gap-2" >
        <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
    <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
  <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
  View
</a>
      </div>
    ) : (
      "-"
    ),
  },
];

    
const tableDatallp = [
  { label: "Business Type", value: data?.business_type || "-" },
  { label: "Aadhar Number", value: data?.aadhar_number || "-" },
  { label: "GST Number", value: data?.gst_number || "-" },
  { label: "Company PAN", value: data?.company_pan || "-" },
  { label: "Individual PAN", value: data?.individual_pan || "-" },
  { label: "ID Proof", value: data?.id_proof || "-" },
     
 { label: "Aadhar File",
  value: data?.aadhar_file ? (
    <div className="flex gap-2" >
     <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
   <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
   View
 </a>
  <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.aadhar_file}`} target="_blank" rel="noopener noreferrer">
  View
</a>
   </div>
  ) : (
    "-"
  ),
},
{
  label: "Aadhar Front Image",
  value: data?.aadhar_front_image ? (
    <div className="flex gap-2" >
     <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
       View
    </a>
     <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
     View
  </a>
   <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_front_image}`} target="_blank" rel="noopener noreferrer">
   View
</a>
   </div>
  ) : (
    "-"
  ),
},
{
  label: "Aadhar Back Image",
  value: data?.aadhar_back_image ? (
    <div className="flex gap-2" >
     <a className='view_btn' href={`https://uat-clone.payhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
       View
    </a>
     <a className='view_btn' href={`https://merchant.mypayhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
     View
  </a>
   <a className='view_btn' href={`https://merchant-api.mypayhaoda.com/${data.aadhar_back_image}`} target="_blank" rel="noopener noreferrer">
   View
</a>
   </div>
  ) : (
    "-"
  ),
},
{ label: "GST File",
  value: data?.gst_file ? (
    <div className="flex gap-2" >
      <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
   <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
   View
 </a>
  <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.gst_file}`} target="_blank" rel="noopener noreferrer">
  View
</a>
    </div>

  ) : (
    "-"
  ),
},
{ label: "Company PAN Image",
  value: data?.company_pan_image ? (
    <div className="flex gap-2" >
     <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.company_pan_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
   <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.company_pan_image}`} target="_blank" rel="noopener noreferrer">
   View
 </a>
  <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.company_pan_image}`} target="_blank" rel="noopener noreferrer">
  View
</a>
   </div>
  ) : (
    "-"
  ),
},
{ label: "Individual PAN Image",
  value: data?.individual_pan_image ? (
    <div className="flex gap-2" >
     <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
  <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
  View
</a>
<a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.individual_pan_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
   </div>
  ) : (
    "-"
  ),
},
{ label: "LLP Certificate Image",
  value: data?.llp_certificate_image ? (
    <div className="flex gap-2" >
      <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.llp_certificate_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
  <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.llp_certificate_image}`} target="_blank" rel="noopener noreferrer">
  View
</a>
<a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.llp_certificate_image}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
    </div>
  ) : (
    "-"
  ),
},
  {
    label: "Canceled Cheque",
    value: data?.canceled_cheque ? (
      <div className="flex gap-2" >
       <a className="view_btn" href={`https://uat-clone.payhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
      View
    </a>
    <a className="view_btn" href={`https://merchant.mypayhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
    View
  </a>
  <a className="view_btn" href={`https://merchant-api.mypayhaoda.com/${data.canceled_cheque}`} target="_blank" rel="noopener noreferrer">
  View
</a>
     </div>
    ) : (
      "-"
    ),
  },
  {
    label: "ID Proof Image",
    value: data?.id_proof_image ? (
     <div className="flex gap-2" >
       <a className='view_btn'  href={`https://uat-clone.payhaoda.com/${data.id_proof_image}`}
      target="_blank" rel="noopener noreferrer">
        View
      </a>
      <a className='view_btn'  href={`https://merchant.mypayhaoda.com/${data.id_proof_image}`}
      target="_blank" rel="noopener noreferrer">
        View
      </a>
      <a className='view_btn'  href={`https://merchant-api.mypayhaoda.com/${data.id_proof_image}`}
      target="_blank" rel="noopener noreferrer">
        View
      </a>
     </div>
      
    ) : (
      "-"
    ),
  },
  
];

const tableDataMap = {
  "Private Limited": tableDataPrivate,
  "Proprietorship": tableDatapro,
  "Individual": tableDataind,
  "Partnership": tableDatapart,
  "LLP": tableDatallp,
};

const tableData = tableDataMap[data?.business_type] || [];

return (
  <>
    <h5 className="text-xl font-semibold my-4">Personal KYC</h5>
    <div className="overflow-x-auto">
      <table className="vertical-table table table-bordered table-striped table-auto w-full mb-4 border border-gray-300">
        <tbody>
          {tableData.map((item, index) => (
            <tr key={index}>
              <th className="px-4 py-4 border-gray-300 text-left border-b">{item?.label}</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">{item?.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);
};

export default PersonalKYC;
