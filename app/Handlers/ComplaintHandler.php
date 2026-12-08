<?php
/**
 * ComplaintHandler — Orkestrasi Logika Bisnis Pengaduan
 * app/Handlers/ComplaintHandler.php
 */

class ComplaintHandler {
    private ComplaintInterface $complaintInterface;

    public function __construct(ComplaintInterface $complaintInterface) {
        $this->complaintInterface = $complaintInterface;
    }

    public function createComplaint(ComplaintRequest $request, int $userId): array {
        $validated = $request->validated();

        $now = new DateTimeImmutable('now');
        $dateYmd = $now->format('Ymd');
        $nomorPengaduan = $this->complaintInterface->generateNextNumberForDate($dateYmd);

        $payload = array_merge($validated, [
            'nomor_pengaduan' => $nomorPengaduan,
            'user_id'         => $userId,
            'tanggal'         => $now->format('Y-m-d H:i:s'),
            'status'          => StatusPengaduan::BARU->value,
        ]);

        return $this->complaintInterface->create($payload);
    }

    public function updateStatus(ComplaintStatusRequest $request): array {
        $id = (int) $request->get('id', 0);
        $existing = $this->complaintInterface->findByIdWithRelations($id);

        if ($existing === null) {
            throw new RuntimeException('Data pengaduan tidak ditemukan.');
        }

        $validated = $request->validated();
        $updated = $this->complaintInterface->update($id, $validated);

        if ($updated === null) {
            throw new RuntimeException('Gagal memperbarui status pengaduan.');
        }

        return $updated;
    }
}
