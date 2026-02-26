interface Props {
  candidateId: number;
}

export const EmailsSection = ({ candidateId }: Props) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-semibold mb-6">Emails</h3>
      <div className="text-center text-gray-500 py-8">
        No emails sent yet
      </div>
    </div>
  );
};
