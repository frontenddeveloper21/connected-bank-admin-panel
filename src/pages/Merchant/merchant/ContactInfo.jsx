import React from "react";
import maskMobileNumber from "../../../utilities/MaskPhonenumber";
import maskEmail from "../../../utilities/MaskEmail";

const ContactInfo = ({ data }) => {
  return (
    <>
      <h5 className="text-xl pb-4 font-semibold">Contact Info</h5>
      <div className="overflow-x-auto">
        <table className="vertical-table table table-bordered table-striped table-auto w-full mb-5 border border-gray-300">
          <tbody>
            <tr>
              <th className="px-4 py-4 text-left border-b border-gray-300">Contact Name</th>
              <td className="px-4 py-4 text-left border-b border-gray-300">
                {data?.contact_name || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 text-left border-b border-gray-300">Contact Mobile</th>
              <td className="px-4 py-4 text-left border-b border-gray-300">
                {data?.contact_number
                  ? maskMobileNumber(data?.contact_number)
                  : "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 text-left border-b border-gray-300">Contact Email</th>
              <td className="px-4 py-4 text-left border-b border-gray-300">
                {data?.contact_email ? maskEmail(data?.contact_email) : "-"}
                {/* {data?.contact_email || "-"} */}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};

export default ContactInfo;
