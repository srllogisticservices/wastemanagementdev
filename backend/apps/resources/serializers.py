from rest_framework import serializers

from .models import Document


class DocumentSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True, allow_null=True)
    document_type_display = serializers.CharField(source='get_document_type_display', read_only=True)
    file_download_url = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = '__all__'
        read_only_fields = ('file_path', 'created_at', 'updated_at')

    def get_file_download_url(self, obj):
        if not obj.file:
            return obj.file_url or ''
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.file.url)
        return obj.file.url
