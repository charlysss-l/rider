export default function Label({ htmlFor, children, required = false }) {
    return (
        <label
            htmlFor={htmlFor}
            className="block text-sm font-medium text-gray-700 mb-1.5 tracking-wide"
        >
            {children}
            {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
    );
}
